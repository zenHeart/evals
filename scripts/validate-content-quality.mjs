#!/usr/bin/env node
/** 新/变更内容的严格质量门禁；历史未改动欠账不阻塞。 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { isSafeSlug } from "./content-readiness.mjs";
import { validateProfile } from "./benchmark-profile.mjs";
import { collectReleases } from "./load-data.mjs";
import { publicCopyErrors } from "./public-copy.mjs";
import { isSelfReportEvidence } from "./evidence-view.mjs";
import { isSafeArchivePath } from "./archive-path.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PROTOCOL_KEYS = ["harness","tools","shots","reasoning_effort","temperature","top_p","token_budget","turn_limit","time_limit","run_count","aggregation","judge"];
const MODEL_KEYS = ["id","name","variant","params","context_window","pricing","modalities","capability_summary","key_traits"];
const EXTRACTION_METHODS = new Set(["dom_table","dom_chart_data","page_text","pdf_text","figure_visual"]);
const PLACEHOLDER = /(?:pending\s+placeholder|^placeholder$|待补|待收录|待建|补全中|本发布尚无能力概述|解读待补)/i;
const errors = [];
const checked = { releases: [], benchmarks: [], archives: [] };

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim().split("\n").filter(Boolean);
}
function changedFiles() {
  return [...new Set([
    ...git(["diff", "--name-only", "origin/main"]),
    ...git(["diff", "--cached", "--name-only", "origin/main"]),
    ...git(["ls-files", "--others", "--exclude-standard"]),
  ])];
}
function readJson(path) { return JSON.parse(readFileSync(path, "utf8")); }
function isHttps(value) { return typeof value === "string" && /^https:\/\//i.test(value); }
function hasText(value) { return typeof value === "string" && value.trim() && !PLACEHOLDER.test(value); }
function sha256(path) { return createHash("sha256").update(readFileSync(path)).digest("hex"); }
const norm = value => String(value ?? "").normalize("NFKC").toLowerCase()
  .replace(/[‘’“”"'`]/g, "").replace(/[‐‑‒–—―−]/g, "-").replace(/-\s*\n\s*/g, "").replace(/\s+/g, " ").trim();

function validateEvidenceFile(file) {
  const evidence = readJson(file);
  const id = evidence.id;
  if (!isSafeSlug(id)) errors.push(`${file}: evidence id 非 URL 安全 kebab-case`);
  if (!Array.isArray(evidence.quotes) || !evidence.quotes.length) errors.push(`${file}: quotes 不得为空`);
  let sourceText = null;
  if (evidence.source_text) {
    const sourcePath = resolve(ROOT, evidence.source_text);
    if (!sourcePath.startsWith(ROOT + "/") || !existsSync(sourcePath)) errors.push(`${file}: source_text 不存在或越界`);
    else sourceText = norm(readFileSync(sourcePath, "utf8"));
  }
  for (const [index, quote] of (evidence.quotes ?? []).entries()) {
    const tag = `${file}: quotes[${index}]`;
    if (!hasText(quote?.cite)) errors.push(`${tag}: cite 不得为空`);
    if (!hasText(quote?.quote) || norm(quote.quote).length < 30) errors.push(`${tag}: 逐字摘录不得短于 30 字符`);
    if (!sourceText && quote?.cite) {
      const sourceId = String(quote.cite).split("@")[0];
      const corpus = join(ROOT, "data/evidence", id, `${sourceId}.txt`);
      if (!existsSync(corpus)) errors.push(`${tag}: 缺少 source_text 或外置语料 ${corpus}`);
      else sourceText = norm(readFileSync(corpus, "utf8"));
    }
    if (sourceText) {
      const parts = norm(quote.quote).split(/\s*(?:…|\.\.\.)\s*/).filter(part => part.length >= 8);
      if (parts.length && !parts.every(part => sourceText.includes(part))) errors.push(`${tag}: 摘录在来源原文中不存在`);
    }
  }
  return evidence;
}

function validateRelease(file) {
  const r = readJson(file);
  let baseEvidence = new Map();
  try {
    const base = JSON.parse(execFileSync("git", ["show", `origin/main:${file}`], { cwd: ROOT, encoding: "utf8" }));
    baseEvidence = new Map((base.benchmark_evidence || []).map(edge => [edge.id, edge]));
  } catch { /* 新 release 没有基线 */ }
  checked.releases.push(file);
  for (const key of ["retrieved_at","last_verified_at","status","notes","revisions"]) {
    if (!Object.hasOwn(r, key)) errors.push(`${file}: 缺少根级 ${key}`);
  }
  if (!Array.isArray(r.revisions)) errors.push(`${file}: revisions 必须为数组`);
  if (!hasText(r.notes)) errors.push(`${file}: notes 不可为空或占位文案`);
  if (!Array.isArray(r.primary_sources) || !r.primary_sources.some(s => isHttps(s?.url))) errors.push(`${file}: 至少需要一个 HTTPS 官方来源`);
  if (!Array.isArray(r.models) || !r.models.length) errors.push(`${file}: models 不可为空`);
  for (const [i, model] of (r.models ?? []).entries()) {
    if (!model || typeof model !== "object") { errors.push(`${file}: models[${i}] 必须为对象`); continue; }
    for (const key of MODEL_KEYS) if (!Object.hasOwn(model, key)) errors.push(`${file}: models[${i}] 缺少 ${key}`);
    if (!hasText(model.capability_summary)) errors.push(`${file}: models[${i}].capability_summary 不可为空或占位文案`);
    if (!Array.isArray(model.key_traits)) errors.push(`${file}: models[${i}].key_traits 必须为数组`);
    else errors.push(...publicCopyErrors(model.key_traits.join("；"), `${file}: models[${i}].key_traits`));
    errors.push(...publicCopyErrors(model.capability_summary, `${file}: models[${i}].capability_summary`));
  }
  for (const [i, edge] of (r.benchmark_evidence ?? []).entries()) {
    const tag = `${file}: benchmark_evidence[${i}]`;
    if (!isSafeSlug(edge.benchmark_id)) errors.push(`${tag}: benchmark_id 非 URL 安全 kebab-case`);
    if (!edge.protocol || typeof edge.protocol !== "object" || Array.isArray(edge.protocol)) errors.push(`${tag}: protocol 必须为对象`);
    else for (const key of PROTOCOL_KEYS) if (!Object.hasOwn(edge.protocol, key)) errors.push(`${tag}: protocol 缺少 ${key}`);
    if (edge.status === "pending" && edge.reported_score?.value !== null) errors.push(`${tag}: pending 不得带数值`);
    for (const flag of ["include_in_self_report", "include_in_performance"]) {
      if (edge[flag] !== undefined && typeof edge[flag] !== "boolean") errors.push(`${tag}: ${flag} 必须为布尔值`);
    }
    if (edge.include_in_self_report === true && !isSelfReportEvidence(edge)) errors.push(`${tag}: 该记录被共享判定排除，不能 include_in_self_report:true`);
    if (edge.score_status === "not_reported" && edge.include_in_performance !== false) errors.push(`${tag}: not_reported 背景事实必须显式 include_in_performance:false`);
    if (edge.extraction) {
      if (!EXTRACTION_METHODS.has(edge.extraction.method)) errors.push(`${tag}: extraction.method 非法`);
      if (!Array.isArray(edge.extraction.checked)) errors.push(`${tag}: extraction.checked 必须为数组`);
    }
    const baseEdge = baseEvidence.get(edge.id);
    const semanticFields = ["status", "attribution_type", "reported_score", "extraction", "include_in_performance", "include_in_self_report", "role", "protocol", "source_url", "locator", "comparison_scope", "benchmark_variant", "model_id", "model_variant", "benchmark_owner", "reported_by", "measured_by"];
    const provenanceRequired = !baseEdge || semanticFields.some(key => JSON.stringify(baseEdge[key]) !== JSON.stringify(edge[key]));
    if (provenanceRequired) {
      if (!edge.extraction || !EXTRACTION_METHODS.has(edge.extraction.method) || !Array.isArray(edge.extraction.checked) || !edge.extraction.checked.length) errors.push(`${tag}: 新增/语义变更 evidence 必须记录 extraction.method 与 checked[]`);
      for (const key of ["benchmark_owner", "reported_by", "measured_by"]) if (!Object.hasOwn(edge, key)) errors.push(`${tag}: 新增/语义变更 evidence 缺少 ${key}`);
    }
    if (edge.score_status === "not_extracted") {
      const method = edge.extraction?.method;
      if (!["page_text","figure_visual"].includes(method)) errors.push(`${tag}: not_extracted 仅允许 page_text 或 figure_visual`);
      if (method === "page_text" && edge.status !== "verified") errors.push(`${tag}: page_text 定性结论必须 verified`);
      if (method === "figure_visual" && edge.status !== "pending") errors.push(`${tag}: figure_visual 必须 pending`);
      const checked = edge.extraction?.checked || [];
      if (!checked.includes("dom_table") || !checked.includes("dom_chart_data")) errors.push(`${tag}: not_extracted 必须记录已检查 dom_table 与 dom_chart_data`);
    }
    if (edge.reported_cost) {
      if (!Number.isFinite(edge.reported_cost.value)) errors.push(`${tag}: reported_cost.value 必须为有限数值`);
      if (!isHttps(edge.source_url)) errors.push(`${tag}: reported_cost 缺少 HTTPS 来源`);
    }
    if (edge.status === "verified" && edge.reported_score?.score_status === "reported") {
      if (!isHttps(edge.source_url)) errors.push(`${tag}: 已报告分数缺少 HTTPS 来源`);
      if (!edge.locator || !Object.values(edge.locator).some(v => hasText(String(v ?? "")))) errors.push(`${tag}: 已报告分数缺少原文定位`);
    }
    if (edge.attribution_type === "comparison_cited") {
      if (r.models.some(model => model.id === edge.model_id)) errors.push(`${tag}: comparison_cited 不得引用本 release 自家模型`);
      if (edge.include_in_self_report !== false) errors.push(`${tag}: comparison_cited 必须 include_in_self_report:false`);
    }
  }

  const archive = r.archive_url;
  if (archive) validateArchive(archive, r);
  else {
    const candidate = readJson(join(ROOT, "data/model-coverage.json")).candidates?.find(c => c.release_id === r.id);
    if (candidate?.archive_path) validateArchive(candidate.archive_path, r);
  }
}

function validateArchive(archivePath, release) {
  if (!isSafeArchivePath(ROOT, archivePath)) {
    errors.push(`${archivePath}: 归档路径越界，必须位于 models/ 内`);
    return;
  }
  const dir = join(ROOT, archivePath.replace(/\/$/, ""));
  checked.archives.push(dir);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) { errors.push(`${archivePath}: 归档目录不存在`); return; }
  const manifestPath = join(dir, "manifest.json");
  const indexPath = join(dir, "index.md");
  if (!existsSync(indexPath)) errors.push(`${archivePath}: 缺少 index.md`);
  else {
    const text = readFileSync(indexPath, "utf8");
    for (const key of ["vendor","model","release","date","source","fetched_at"]) {
      if (!new RegExp(`^${key}:`, "m").test(text)) errors.push(`${archivePath}: index.md frontmatter 缺少 ${key}`);
    }
  }
  if (!existsSync(manifestPath)) { errors.push(`${archivePath}: 缺少 manifest.json`); return; }
  const manifest = readJson(manifestPath);
  if (!Array.isArray(manifest.files) || !manifest.files.length) errors.push(`${archivePath}: manifest.files 为空`);
  if (!(manifest.files ?? []).some(entry => entry.path !== "index.md")) errors.push(`${archivePath}: 缺少实质主文档`);
  const sources = new Set((release.primary_sources ?? []).map(s => s.url));
  if (manifest.source && !sources.has(manifest.source)) errors.push(`${archivePath}: manifest.source 与 release 来源不一致`);
  for (const entry of manifest.files ?? []) {
    const rel = String(entry.path ?? "");
    const target = resolve(dir, rel);
    if (!target.startsWith(dir + "/")) { errors.push(`${archivePath}: 非法归档路径 ${rel}`); continue; }
    if (!existsSync(target)) { errors.push(`${archivePath}: 归档文件不存在 ${rel}`); continue; }
    if (entry.sha256 && sha256(target) !== entry.sha256) errors.push(`${archivePath}: SHA-256 不匹配 ${rel}`);
  }
  for (const edge of release.benchmark_evidence ?? []) {
    const figure = edge.locator?.figure;
    if (typeof figure !== "string" || !figure.includes("images/")) continue;
    const target = resolve(dir, figure);
    if (!target.startsWith(dir + "/") || !existsSync(target)) errors.push(`${archivePath}: evidence 引用的图片不存在 ${figure}`);
  }
}

function validateBenchmark(file) {
  const b = readJson(file);
  checked.benchmarks.push(file);
  if (!isSafeSlug(b.id)) errors.push(`${file}: id 非 URL 安全 kebab-case`);
  if (b.profile?.template !== "benchmark-profile/v2") { errors.push(`${file}: 新评估必须使用 benchmark-profile/v2`); return; }
  errors.push(...validateProfile(b.profile, file, b).map(message => `${file}: ${message}`));
  if (!hasText(b.summary) || !hasText(b.interpretation)) errors.push(`${file}: summary/interpretation 不可为空或占位文案`);
  errors.push(...publicCopyErrors(b.summary, `${file}: summary`));
  errors.push(...publicCopyErrors(b.interpretation, `${file}: interpretation`));
  const evidencePath = join(ROOT, "data/evidence", `${b.id}.evidence.json`);
  if (!existsSync(evidencePath)) errors.push(`${file}: 缺少 ${evidencePath}`);
  else {
    const evidence = validateEvidenceFile(evidencePath);
    const quoted = new Set((evidence.quotes ?? []).map(quote => quote.cite));
    const walk = value => {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === "object") for (const [key, child] of Object.entries(value)) {
        if (key === "cite") for (const cite of Array.isArray(child) ? child : [child]) if (!quoted.has(cite)) errors.push(`${file}: cite 无逐字证据 ${cite}`);
        else walk(child);
      }
    };
    walk(b);
    for (const cites of Object.values(b.profile?.cites ?? {})) for (const cite of cites ?? []) if (!quoted.has(cite)) errors.push(`${file}: cite 无逐字证据 ${cite}`);
  }
}

const files = changedFiles();
const changedSet = new Set(files);
const releases = new Map(collectReleases().map(release => [release.id, release]));

function allReleaseFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) allReleaseFiles(path, out);
    else if (entry.name.endsWith(".json") && entry.name !== "manifest.json") out.push(path);
  }
  return out;
}
function checkDuplicateReleases() {
  const groups = new Map();
  for (const path of allReleaseFiles(join(ROOT, "data", "model-releases", "official"))) {
    const release = readJson(path);
    const source = release.primary_sources?.map(item => item.url).find(Boolean) || "";
    const key = [source.replace(/[?#].*$/, ""), release.release_date || "", [...(release.models || []).map(model => model.id)].sort().join(",")].join("|");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push({ path: relative(ROOT, path).replace(/\\/g, "/"), release });
  }
  for (const group of groups.values()) {
    if (group.length < 2 || !group.some(item => changedSet.has(item.path))) continue;
    errors.push(`[duplicate-release] 同来源/日期/模型集合存在重复 release：${group.map(item => `${item.path} (${item.release.id})`).join("、")}`);
  }
}
checkDuplicateReleases();
for (const file of files) {
  if (!existsSync(join(ROOT, file))) continue;
  if (/^data\/model-releases\/official\/.*\.json$/.test(file)) validateRelease(file);
  else if (/^data\/benchmarks\/[^/]+\.json$/.test(file)) validateBenchmark(file);
  else if (/^data\/evidence\/[^/]+\.evidence\.json$/.test(file)) validateEvidenceFile(file);
  else if (/^data\/evidence\/[^/]+\.source\.txt$/.test(file)) {
    const evidenceFile = file.replace(/\.source\.txt$/, ".evidence.json");
    if (!existsSync(join(ROOT, evidenceFile))) errors.push(`${file}: 缺少对应 evidence JSON ${evidenceFile}`);
    else validateEvidenceFile(evidenceFile);
  }
  else if (/^models\/[^/]+\/.+/.test(file)) {
    const archiveDir = file.split("/").slice(0, 2).join("/");
    const indexPath = join(ROOT, archiveDir, "index.md");
    if (!existsSync(indexPath)) errors.push(`${archiveDir}: 缺少 index.md`);
    else {
      const match = readFileSync(indexPath, "utf8").match(/^release:\s*(.+)$/m);
      const release = match && releases.get(match[1].trim());
      if (!release) errors.push(`${archiveDir}: index.md release 外键不存在`);
      else validateArchive(archiveDir, release);
    }
  }
}
const uniqueErrors = [...new Set(errors)];
console.log(JSON.stringify({ ok: uniqueErrors.length === 0, changed_files: files.length, checked, errors: uniqueErrors }, null, 2));
process.exit(uniqueErrors.length ? 1 : 0);
