#!/usr/bin/env node
/**
 * validate-site.mjs — 站点级结构校验门禁（书内 validate.js 之外的第二道闸）。
 *
 * 原则（_docs/evals-goal.md）：任何已经发生过一次的结构性错误，
 * 都不应该靠 Agent 下次继续记住；应该转成 validator。
 *
 * 覆盖：
 *   1. 封面/章节数一致性 —— cover.svg 的「N 章 / M 个部分」必须与 metadata.yaml 同源
 *   2. 章节交叉引用有效性 —— 「第 N 章」「见/读 N.M(.K)」必须指向真实存在的章节/小节
 *   3. benchmark 数据 schema —— 必填字段、id 路径安全、status/evidence 枚举
 *   4. dist 内部链接完整性 —— 相对 href/src 目标必须存在（构建后运行）
 *   5. 构建产物隐私 —— dist 不得包含 research/ 等内部素材
 *   6. 时间轴时序单调性 —— 所有页面 .feed 内的 .evt-date 必须严格单调倒序
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { profileAnchors } from "./benchmark-profile.mjs";
import { loadBenchData } from "./load-data.mjs";
import { findInternalTerms, findVisibleInternalTerms } from "./public-copy.mjs";
import { metricMatches } from "./evidence-view.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const errors = [];
const warn = [];

function err(msg) { errors.push(msg); }

// ---------------------------------------------------------------- metadata 解析

function readPartStructure() {
  const lines = readFileSync(join(ROOT, "book", "metadata.yaml"), "utf-8").split(/\r?\n/);
  const parts = [];
  let inChapters = false;
  for (const line of lines) {
    if (line.trim() === "chapters:") { inChapters = true; continue; }
    if (inChapters && /^[a-zA-Z_]+:/.test(line)) break;
    if (!inChapters) continue;
    const partMatch = line.match(/^\s+- part: "(.+)"\s*$/);
    if (partMatch) parts.push({ title: partMatch[1], items: [] });
    else {
      const itemMatch = line.match(/^\s+- ([a-zA-Z0-9_.-]+\.md)\s*$/);
      if (itemMatch && parts.length > 0) parts[parts.length - 1].items.push(itemMatch[1]);
    }
  }
  return parts;
}

// ---------------------------------------------------------------- 1. 封面一致性

function checkCoverConsistency(parts) {
  const chapterCount = parts.flatMap(p => p.items).length;
  const partCount = parts.length;
  const svgPath = join(ROOT, "book", "cover", "cover.svg");
  if (!existsSync(svgPath)) { err(`[cover] 缺少 ${svgPath}`); return; }
  const svg = readFileSync(svgPath, "utf-8");
  const mCh = svg.match(/>(\d+) 章</);
  const mPart = svg.match(/>(\d+) 个部分</);
  if (!mCh || !mPart) { err("[cover] cover.svg 中找不到「N 章 / M 个部分」文本（模板被改动？）"); return; }
  if (Number(mCh[1]) !== chapterCount) err(`[cover] 封面章数 ${mCh[1]} ≠ metadata 实际 ${chapterCount}（重排章节后必须同步封面）`);
  if (Number(mPart[1]) !== partCount) err(`[cover] 封面部分数 ${mPart[1]} ≠ metadata 实际 ${partCount}`);
  const distCover = join(ROOT, "dist", "cover.svg");
  if (existsSync(distCover)) {
    const dsvg = readFileSync(distCover, "utf-8");
    if (!dsvg.includes(`>${chapterCount} 章<`) || !dsvg.includes(`>${partCount} 个部分<`)) {
      err(`[cover] dist/cover.svg 数字与 metadata 不一致——请重新 npm run build`);
    }
  }
}

// ---------------------------------------------------------------- 2. 交叉引用

function checkCrossReferences(parts) {
  const flat = parts.flatMap(p => p.items);
  const chapterNums = new Set();
  const sectionNums = new Set();
  for (const f of flat) {
    const mdPath = join(ROOT, "book", "chapters", f);
    if (!existsSync(mdPath)) continue; // 章节文件存在性由 book/validate.js 负责
    const md = readFileSync(mdPath, "utf-8").replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");
    for (const m of md.matchAll(/^#{1,3}\s+(\d+(?:\.\d+)*)[\s.]/gm)) {
      const num = m[1];
      if (num.includes(".")) sectionNums.add(num);
      else chapterNums.add(num);
    }
  }
  for (const f of flat) {
    const mdPath = join(ROOT, "book", "chapters", f);
    if (!existsSync(mdPath)) continue;
    const md = readFileSync(mdPath, "utf-8").replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");
    const lines = md.split(/\r?\n/);
    // 自测节内引用其他章节的小节 = 高危旧编号残留信号（自测通常引用本章）；仅警告不阻断
    let inQuiz = false;
    const curNum = f.match(/chapter-(\d+)/)?.[1] ?? null;
    lines.forEach((line, i) => {
      if (/^##\s/.test(line.trim())) inQuiz = /自测/.test(line);
      if (inQuiz && curNum) {
        for (const m of line.matchAll(/(?:见|读|对应|参见|详见|回顾)\s*(\d+\.\d+)/g)) {
          const refCh = m[1].split(".")[0];
          if (refCh !== curNum && chapterNums.has(refCh)) {
            warn.push(`[xref-suspect] ${f}:${i + 1} 自测节引用了其他章小节「${m[1]}」——可能是章节重排前的旧编号（同章常为 ${curNum}.${m[1].split(".").slice(1).join(".")}），请人工确认`);
          }
        }
      }
      for (const m of line.matchAll(/第\s*(\d+)\s*章/g)) {
        if (!chapterNums.has(m[1])) err(`[xref] ${f}:${i + 1} 引用了不存在的「第 ${m[1]} 章」→ "${line.trim().slice(0, 60)}"`);
      }
      for (const m of line.matchAll(/(?:见|读|对应|参见|详见|回顾)\s*(\d+\.\d+(?:\.\d+)?)/g)) {
        if (!sectionNums.has(m[1])) err(`[xref] ${f}:${i + 1} 引用了不存在的小节「${m[1]}」→ "${line.trim().slice(0, 60)}"`);
      }
    });
  }
}

// ---------------------------------------------------------------- 3. benchmark schema（构建消费视图）

const STATUS_ENUM = ["active", "rolling", "near-saturation", "historical", "superseded", "deprecated"];

function checkBenchmarkSchema() {
  // 深度 schema/外键/枚举校验在 scripts/validate-data.mjs（实体层）；此处校验构建实际消费的关键不变量
  const benchDir = join(ROOT, "data", "benchmarks");
  if (!existsSync(benchDir)) { err("[bench] 缺少 data/benchmarks/（实体数据层）"); return; }
  const files = readdirSync(benchDir).filter(f => f.endsWith(".json"));
  if (!files.length) { err("[bench] data/benchmarks/ 为空"); return; }
  const catIds = new Set(
    existsSync(join(ROOT, "data", "taxonomy.json"))
      ? (JSON.parse(readFileSync(join(ROOT, "data", "taxonomy.json"), "utf-8")).categories || []).map(c => c.id)
      : []
  );
  const ids = new Set();
  for (const f of files) {
    let b;
    try { b = JSON.parse(readFileSync(join(benchDir, f), "utf-8")); }
    catch (e) { err(`[bench:${f}] 解析失败: ${e.message}`); continue; }
    const at = `bench:${b.id || f}`;
    for (const k of ["id", "name", "summary"]) {
      if (b[k] === undefined || b[k] === null || b[k] === "") err(`[${at}] 缺少必填字段 ${k}`);
    }
    if (!/^[a-z0-9][a-z0-9-]*$/.test(b.id || "")) err(`[${at}] id 必须是 URL 安全 slug（详情页路径依赖它）`);
    if (ids.has(b.id)) err(`[${at}] id 重复`);
    ids.add(b.id);
    const cat = (b.categories || [])[0];
    if (cat && catIds.size && !catIds.has(cat)) err(`[${at}] 未知 category "${cat}"`);
    if (b.status && !STATUS_ENUM.includes(b.status)) err(`[${at}] 非法 status "${b.status}"（允许：${STATUS_ENUM.join("|")}）`);
    for (const s of b.official_sources || []) {
      if (!s.url || !/^https?:\/\//.test(s.url)) err(`[${at}] official_sources 条目缺少合法 url`);
    }
  }
}

// ---------------------------------------------------------------- 4/5. dist 链接与隐私

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function checkDist() {
  const dist = join(ROOT, "dist");
  if (!existsSync(join(dist, "index.html"))) {
    warn.push("[dist] dist/index.html 不存在——先运行 npm run build 再跑本校验才能覆盖链接检查");
    return;
  }
  const files = walk(dist);
  const htmlFiles = files.filter(f => f.endsWith(".html"));
  const fileSet = new Set(files.map(f => relative(dist, f).replace(/\\/g, "/")));
  // 目录式链接（/benchmarks/gpqa/）目标按 目录/index.html 归一
  const dirSet = new Set(
    files.filter(f => f.endsWith(".html"))
      .flatMap(f => {
        const rel = relative(dist, f).replace(/\\/g, "/");
        return rel.endsWith("/index.html") ? [rel.slice(0, -"index.html".length)] : [];
      })
  );

  // 5. 隐私：research 素材不得进入 dist
  const leaked = files.filter(f => relative(dist, f).replace(/\\/g, "/").startsWith("research/"));
  if (leaked.length) err(`[privacy] dist 中发现内部 research 产物 ${leaked.length} 个（示例：${relative(dist, leaked[0])}）`);

  // 5b. 占位文案：dist 中不得残留「待补」类未完成标记
  for (const f of htmlFiles) {
    const html = readFileSync(f, "utf-8");
    for (const pat of ["解读待补", "待收录", "待建"]) {
      if (html.includes(pat)) err(`[placeholder] ${relative(dist, f)} 残留占位文案「${pat}」`);
    }
  }

  // 5c. 公开资产内部术语：HTML/JS/JSON/XML 全部扫描
  for (const f of files) {
    if (!/\.(?:html|js|json|xml)$/.test(f)) continue;
    const content = readFileSync(f, "utf-8");
    const rel = relative(dist, f).replace(/\\/g, "/");
    const terms = f.endsWith(".html") && !rel.startsWith("book/") ? findVisibleInternalTerms(content) : findInternalTerms(content);
    if (terms.length) err(`[public-copy] ${rel} 包含内部术语：${terms.join("、")}`);
  }

  // 5d. 缺失分值不得渲染为绿色/琥珀色 anchor
  for (const f of htmlFiles) {
    const html = readFileSync(f, "utf-8");
    for (const match of html.matchAll(/<a[^>]*class="[^"]*bchip[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
      const inner = match[1].replace(/<[^>]+>/g, " ").trim();
      const classes = match[0].match(/class="([^"]*)"/)?.[1] || "";
      if (/(?:^|\s)(?:ok|chart)(?:\s|$)/.test(classes) && !/\d/.test(inner)) {
        err(`[chip-state] ${relative(dist, f)} 绿色/图表芯片缺少有限数值：${inner.slice(0, 120)}`);
      }
      if (/<b>\s*-\s*<\/b>/.test(match[1])) {
        err(`[chip-state] ${relative(dist, f)} 缺失分值仍为可点击芯片：${inner.slice(0, 120)}`);
      }
    }
  }

  // 5e. 时间轴数据稳定路径与旧资产兼容
  const releaseIndex = join(dist, "releases", "index.html");
  const releaseData = join(dist, "releases", "data.json");
  if (existsSync(releaseIndex)) {
    const html = readFileSync(releaseIndex, "utf8");
    if (!html.includes("data.json?v=")) err("[timeline-data] /releases/ 未使用稳定路径 + hash query");
    if (!existsSync(releaseData)) err("[timeline-data] 缺少稳定数据文件 dist/releases/data.json");
    else {
      try { JSON.parse(readFileSync(releaseData, "utf8")); }
      catch (error) { err(`[timeline-data] data.json 无法解析：${error.message}`); }
    }
  }

  // 4. 内部链接
  let checked = 0;
  for (const f of htmlFiles) {
    // 剔除 <script>/<style> 内容：内联 JS 里的 href 拼接模板不是真实链接
    const html = readFileSync(f, "utf-8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
    const base = dirname(f);
    const relFromDist = relative(dist, base).replace(/\\/g, "/");
    for (const m of html.matchAll(/(?:href|src)="([^"#]+)(#[^"]*)?"/g)) {
      const raw = m[1];
      if (/^(https?:|mailto:|data:|javascript:)/.test(raw)) continue;
      // 查询参数只影响页面状态（如 /choose/?task=…&a=…），按路径部分检查；纯 ?query 指向当前页
      const path = raw.split("?")[0] || "./";
      const target = path.startsWith("/") ? join(dist, path) : resolve(base, path);
      const rel = relative(dist, target).replace(/\\/g, "/");
      if (rel.startsWith("..")) { err(`[link] ${relative(dist, f)} → "${raw}" 越出 dist`); continue; }
      checked++;
      // resolve 会吃掉链接尾斜杠：目录式链接（../gpqa/）按 gpqa/index.html 兜底
      const asDir = rel + "/index.html";
      if (!fileSet.has(rel) && !fileSet.has(asDir)) {
        err(`[link] ${relative(dist, f)} → "${raw}" 目标不存在（dist/${rel}${fileSet.has(asDir) ? "" : " 或 " + asDir}）`);
      }
    }
  }
  console.log(`  [dist] 链接检查 ${htmlFiles.length} 个 HTML / ${checked} 个内部引用`);
}

// ---------------------------------------------------------------- 6. 时间轴时序单调性门禁（goal.md 原则：已发生过的结构性错误必须转为 validator）

function checkTimelineMonotonicity() {
  const dist = join(ROOT, "dist");
  if (!existsSync(join(dist, "index.html"))) return;
  const files = walk(dist).filter(f => f.endsWith(".html"));
  let checkedFeeds = 0;
  let checkedEvents = 0;

  for (const f of files) {
    const html = readFileSync(f, "utf-8");
    const parts = html.split(/<div class="feed[^"]*"/);
    if (parts.length <= 1) continue;

    for (let i = 1; i < parts.length; i++) {
      const feedChunk = parts[i].split("</main>")[0].split(/<div class="feed[^"]*"/)[0];
      const dates = [...feedChunk.matchAll(/<span class="evt-date">([^<]+)<\/span>/g)].map(m => m[1].trim());
      if (dates.length <= 1) continue;
      checkedFeeds++;
      checkedEvents += dates.length;

      for (let j = 1; j < dates.length; j++) {
        const prev = dates[j - 1];
        const curr = dates[j];
        if (prev === "日期不明" || curr === "日期不明") continue;
        // 严格要求时间必须单调倒序（prev >= curr）
        if (prev.localeCompare(curr) < 0) {
          err(`[timeline-monotonicity] ${relative(dist, f)} 时间轴时序错乱：第 ${j} 项「${prev}」早于第 ${j + 1} 项「${curr}」，未严格按发布时间倒序排列！`);
          break;
        }
      }
    }
  }
  console.log(`  [timeline] 时序单调性检查 ${checkedFeeds} 个时间轴 / ${checkedEvents} 个事件卡片`);
}

// ---------------------------------------------------------------- 评测档案模板渲染门禁
/** 带 profile 的实体：详情页必须渲染全部模板章节锚点、每个来源条目与成绩/来源区；角标不得指向不存在的来源 */
function checkBenchmarkProfiles() {
  const dir = join(ROOT, "data", "benchmarks");
  const dist = join(ROOT, "dist", "benchmarks");
  if (!existsSync(dist)) return;
  let n = 0;
  const db = loadBenchData();
  for (const f of readdirSync(dir).filter(x => x.endsWith(".json"))) {
    const b = JSON.parse(readFileSync(join(dir, f), "utf-8"));
    if (!b.profile || db.readiness.benchmarks[b.id]?.linkable===false) continue;
    const page = join(dist, b.id, "index.html");
    if (!existsSync(page)) { err(`[profile] ${b.id} 缺少详情页`); continue; }
    const html = readFileSync(page, "utf-8");
    if (!html.includes(`data-profile="${b.profile.template}"`)) err(`[profile] ${b.id} 详情页未使用统一档案模板渲染`);
    // v1：模板章节 + ledger / adoption / links / refs；v2：一眼看懂 … 附录 A–F（见 profileAnchors）
    for (const [key, title] of profileAnchors(b.profile)) if (!html.includes(`id="p-${key}"`)) err(`[profile] ${b.id} 详情页缺少「${title}」（#p-${key}）`);
    for (const s of b.profile.sources) if (!html.includes(`id="src-${s.id}"`)) err(`[profile] ${b.id} 参考来源缺少 ${s.id}`);
    for (const m of html.matchAll(/href="#src-([^"]+)"/g)) if (!html.includes(`id="src-${m[1]}"`)) err(`[profile] ${b.id} 角标指向不存在的来源 ${m[1]}`);
    for (const m of html.matchAll(/href="\.\.\/\.\.\/models\/([^"/]+)\/#([^"]+)"/g)) {
      const modelPage = join(ROOT, "dist", "models", m[1], "index.html");
      if (!existsSync(modelPage)) err(`[profile] ${b.id} 模型链接目标不存在 ${m[1]}`);
      else if (!readFileSync(modelPage, "utf8").includes(`id="${m[2]}"`)) err(`[profile] ${b.id} 模型锚点不存在 ${m[1]}#${m[2]}`);
    }
    const primary = b.metrics?.[0];
    const numericRows = db.releases.flatMap(r => (r.evidence || []).filter(e =>
      e.benchmark_id === b.id && e.status === "verified" && e.score_status === "reported" && Number.isFinite(e.value)
      && (!primary || metricMatches(e, primary) || ((b.metrics || []).length === 1 && !e.metric))
    ));
    if (numericRows.length) {
      if (!html.includes('data-latest-state="ready"')) err(`[profile] ${b.id} 有数值账本但最新收录为空`);
      if (!html.includes('data-model-link="true"')) err(`[profile] ${b.id} 榜首/最新模型未渲染直链`);
      if (!html.includes('data-benchmark-top-state="ready"') && !html.includes("本站暂无符合条件的收录分数")) {
        err(`[profile] ${b.id} 无同口径主指标时未说明榜首空态原因`);
      }
    }
    n++;
  }
  console.log(`  [profile] 统一档案模板渲染检查 ${n} 个评测页`);
}

// ---------------------------------------------------------------- 内容就绪产物门禁
function checkReadinessArtifacts() {
  const dist = join(ROOT, "dist");
  if (!existsSync(join(dist, "index.html"))) return;
  const db = loadBenchData();
  const manifestPath = join(dist, "benchmarks-page-manifest.json");
  if (!existsSync(manifestPath)) { err("[readiness] 缺少 benchmarks-page-manifest.json"); return; }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const expectedBenchmarks = new Set(manifest.pages || []);
  const actualBenchmarks = new Set();
  for (const name of readdirSync(join(dist, "benchmarks"))) {
    if(name==="releases")continue;
    const page = join(dist, "benchmarks", name, "index.html");
    if (existsSync(page)) actualBenchmarks.add(`/benchmarks/${name}/`);
  }
  for (const path of expectedBenchmarks) if (!actualBenchmarks.has(path)) err(`[readiness] manifest 中的评估页不存在：${path}`);
  for (const path of actualBenchmarks) if (!expectedBenchmarks.has(path)) err(`[readiness] 孤儿评估页不在 manifest：${path}`);

  const expectedModels = new Set(db.releases.filter(r => r.readiness?.linkable !== false).map(r => `/models/${r.id}/`));
  const redirects = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT, "scripts", "model-redirects.json"), "utf8"))));
  const actualModels = new Set();
  for (const name of readdirSync(join(dist, "models"))) {
    if (redirects.has(name)) continue;
    const page = join(dist, "models", name, "index.html");
    if (existsSync(page)) actualModels.add(`/models/${name}/`);
  }
  for (const path of expectedModels) if (!actualModels.has(path)) err(`[readiness] 应发布的模型页不存在：${path}`);
  for (const path of actualModels) if (!expectedModels.has(path)) err(`[readiness] 孤儿模型页不在 readiness manifest：${path}`);

  const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
  for (const path of [...expectedBenchmarks, ...expectedModels]) {
    if (!sitemap.includes(`<loc>https://evals.zenheart.site${path}</loc>`)) err(`[readiness] sitemap 缺少已发布页面：${path}`);
  }

  const searchFile = readFileSync(join(dist, "search-data.js"), "utf8");
  const searchMatch = searchFile.match(/window\.EVALS_SEARCH=(.*);\s*$/s);
  if (!searchMatch) err("[readiness] search-data.js 无法解析");
  else {
    const search = JSON.parse(searchMatch[1]);
    const searchPaths = new Set(search.map(row => `/${String(row.u).replace(/^\//, "")}`));
    for (const path of [...expectedBenchmarks, ...expectedModels]) if (!searchPaths.has(path)) err(`[readiness] 搜索索引缺少已发布页面：${path}`);
    for (const path of searchPaths) {
      if ((path.startsWith("/models/") || path.startsWith("/benchmarks/")) && path !== "/models/" && path !== "/benchmarks/" && !expectedModels.has(path) && !expectedBenchmarks.has(path)) {
        err(`[readiness] 搜索索引包含未发布页面：${path}`);
      }
    }
  }

  for (const file of walk(dist).filter(f => f.endsWith(".html"))) {
    const html = readFileSync(file, "utf8");
    for (const match of html.matchAll(/<a\b[^>]*(?:is-disabled|aria-disabled="true")[^>]*>/g)) {
      err(`[readiness] 禁用项仍是可点击 anchor：${relative(dist, file)} ${match[0].slice(0, 120)}`);
    }
  }
  console.log(`  [readiness] 页面 manifest / 禁用语义 / sitemap 一致性通过（${expectedBenchmarks.size} 评估页，${expectedModels.size} 模型页）`);
}

// ---------------------------------------------------------------- main

const parts = readPartStructure();
console.log("validate-site：站点结构门禁");
checkCoverConsistency(parts);
checkCrossReferences(parts);
checkBenchmarkSchema();
checkDist();
checkReadinessArtifacts();
checkTimelineMonotonicity();
checkBenchmarkProfiles();

if (warn.length) warn.forEach(w => console.log(`  ⚠ ${w}`));
if (errors.length) {
  console.error(`\n✗ validate-site 失败，${errors.length} 个问题：`);
  errors.slice(0, 60).forEach(e => console.error("  ✗ " + e));
  if (errors.length > 60) console.error(`  … 其余 ${errors.length - 60} 个略`);
  process.exit(1);
}
console.log("✓ validate-site 全部通过");
