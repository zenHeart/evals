/**
 * load-data.mjs — 构建期数据加载层（唯一数据消费入口）。
 *
 * 数据源（goal.md §11 实体结构）：
 *   data/benchmarks/<id>.json          benchmark 实体
 *   data/taxonomy.json                 类别本体
 *   data/vendors.json                  厂商注册表
 *   data/model-releases/（递归全部 JSON）  release 实体 + evidence edges（legacy 与 official）
 *
 * 输出兼容视图：build-web.mjs 与 build-benchmarks-hub.mjs 通过本模块取数，
 * 不再直接读任何单个数据文件；「已核验 / 待核验」计数在此统一派生（goal §12.2：
 * 公开计数只统计 verified evidence，pending 永远显式展示、不混入）。
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildReadinessManifest, isSafeSlug } from "./content-readiness.mjs";
import { benchmarkChipName, evidenceState, isSelfReportEvidence, PROTOCOL_KEYS, protocolComplete, resolveMetric } from "./evidence-view.mjs";
import { sanitizeBenchmarkPublicText, sanitizePublicText } from "./public-text.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = join(__dirname, "..", "data");

function readJson(p) {
  return JSON.parse(readFileSync(p, "utf-8"));
}

/** 递归收集 model-releases 下的 release JSON（legacy/、official/<vendor>/ 等任意层级），保证按发布日期倒序排序 */
export function collectReleases(dir = join(DATA, "model-releases")) {
  const out = [];
  function walk(d) {
    if (!existsSync(d)) return;
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith(".json") && name !== "manifest.json") out.push(readJson(p));
    }
  }
  walk(dir);
  return out.sort((a, b) => (b.release_date || "").localeCompare(a.release_date || "") || (a.id || "").localeCompare(b.id || ""));
}

let cache = null;

/**
 * 新鲜度窗口（goal §12.7 / 站点口径）：只有窗口内的 dated 证据进入公开计数与主视图；
 * 窗口外与日期缺失的证据归入 archive（历史引用），不丢不删、降级展示。
 * 记录模式本身冻结不变——时间推进自动完成新旧分离，无需迁移。
 */
export const FRESH_WINDOW_YEARS = 3;
export function freshCutoff() {
  return new Date(Date.now() - FRESH_WINDOW_YEARS * 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);
}

export function loadUseCases() {
  const dir = join(DATA, "use-cases");
  const map = {};
  if (existsSync(dir)) {
    for (const f of readdirSync(dir)) {
      if (f.endsWith(".json")) {
        const u = readJson(join(dir, f));
        if (u && u.id) map[u.id] = u;
      }
    }
  }
  return map;
}

/** data/competitor-columns/<vendor>/<release>.json：每个文件是一篇官方发布页里竞品列的结构化记录 */
export function loadCompetitorColumns(dir = join(DATA, "competitor-columns")) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const v of readdirSync(dir, { withFileTypes: true })) {
    if (!v.isDirectory()) continue;
    for (const f of readdirSync(join(dir, v.name)).filter(f => f.endsWith(".json")).sort())
      out.push({ ...readJson(join(dir, v.name, f)), _file: `${v.name}/${f}` });
  }
  return sanitizePublicText(out);
}

/** Benchmark compatibility view; chip_name is optional and never replaced by its slug. */
export function mapBenchmarkEntity(b) {
  b = sanitizeBenchmarkPublicText(b);
  const sources = b.official_sources || [];
  return {
    id: b.id,
    name: b.name,
    chipName: b.chip_name ?? b.chipName ?? null,
    category: (b.categories && b.categories[0]) || null,
    // 指标声明：/choose/ 领域目录的 0–100 换算规则使用（model-compare.mjs ruleFromEntity）
    metrics: b.metrics || [],
    tests: b.summary ?? null,
    protocol: b.default_protocol?.raw ?? null,
    meaning: b.interpretation ?? null,
    adoptionNote: b.notes ?? null,
    status: b.status ?? null,
    contentStatus: b.content_status ?? null,
    lastVerifiedAt: b.last_verified_at ?? null,
    fullName: b.full_name ?? null,
    profile: b.profile ?? null,
    // v2 档案的正文就是实体顶层字段（measures / limitations / versions …），渲染时需要原始实体
    entity: b.profile?.template === "benchmark-profile/v2" ? b : null,
    url: (sources.find(s => s.kind === "site") || sources[0] || {}).url ?? null,
    paper: (sources.find(s => s.kind === "paper") || {}).url ?? null,
    // evidence 视图在下方统一填充
    adoption: [],
    _verified: 0,
    _pending: 0,
    _archived: 0,
  };
}

function presentLocatorValue(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

/**
 * Release evidence compatibility view. Optional presentation fields pass through;
 * legacy records get deterministic labels from their benchmark/metric declarations.
 */
export function protocolFingerprint(evidence) {
  if (!evidence?.protocol || typeof evidence.protocol !== "object" || Array.isArray(evidence.protocol)) return null;
  return createHash("sha256")
    .update(JSON.stringify(PROTOCOL_KEYS.map(key => evidence.protocol[key] ?? null)))
    .digest("hex");
}

export function mapReleaseEvidence(e, benchmark = null) {
  const hasReportedScore = e.reported_score && typeof e.reported_score === "object" && !Array.isArray(e.reported_score);
  const score = hasReportedScore ? e.reported_score : e;
  const metricInput = { ...e, metric: score.metric ?? null, unit: score.unit ?? null };
  const metric = resolveMetric(metricInput, benchmark);
  return {
    id: e.id,
    model_id: e.model_id ?? null,
    model_variant: e.model_variant ?? null,
    benchmark_id: e.benchmark_id,
    benchmark_name: benchmark?.name ?? null,
    benchmark_chip_name: benchmark?.chip_name ?? benchmark?.chipName ?? null,
    metric: score.metric ?? null,
    metric_name: metric?.name ?? null,
    metric_chip_name: metric?.chip_name ?? metric?.chipName ?? null,
    metric_aliases: Array.isArray(metric?.aliases) ? [...metric.aliases] : [],
    unit: score.unit ?? null,
    direction: score.direction ?? e.direction ?? metric?.direction ?? null,
    score_status: score.score_status ?? null,
    evidence_type: e.evidence_type ?? null,
    extraction: e.extraction ?? null,
    protocol: e.protocol ?? {},
    protocol_complete: protocolComplete(e),
    protocol_fingerprint: protocolFingerprint(e),
    locator_present: Boolean(e.locator && Object.values(e.locator).some(value => presentLocatorValue(value))),
    comparison_scope: e.comparison_scope ?? null,
    source_tier: e.source_tier ?? null,
    locator: e.locator ?? null,
    retrieved_at: e.retrieved_at ?? null,
    last_verified_at: e.last_verified_at ?? null,
    notes: e.notes ?? null,
    variant: e.benchmark_variant ?? e.variant ?? null,
    variant_label: e.variant_label ?? null,
    display: score.display ?? null,
    chip_display: score.chip_display ?? null,
    value: typeof score.value === "number" ? score.value : null,
    status: e.status ?? "pending",
    harness: e.harness ?? e.protocol?.harness ?? null,
    effort: e.effort ?? e.protocol?.reasoning_effort ?? null,
    temperature: e.protocol?.temperature ?? null,
    topP: e.protocol?.top_p ?? null,
    attribution: e.attribution_type ?? e.attribution ?? null,
    include_in_self_report: e.include_in_self_report ?? null,
    include_in_performance: e.include_in_performance ?? null,
    role: e.role ?? null,
    reported_cost: e.reported_cost ?? null,
    benchmark_owner: e.benchmark_owner ?? null,
    reported_by: e.reported_by ?? null,
    measured_by: e.measured_by ?? null,
    owner: e.owner ?? null,
    reporter: e.reporter ?? e.reported_by ?? null,
    url: e.source_url ?? null,
  };
}

/** Public JSON view: sanitize copy and omit raw internal evidence by default. */
export function publicEvidenceView(evidence) {
  const {
    notes: _notes,
    locator: _locator,
    protocol: _protocol,
    extraction: _extraction,
    temperature: _temperature,
    topP: _topP,
    ...safe
  } = evidence;
  return sanitizePublicText(safe);
}

export function loadBenchData() {
  if (cache) return cache;
  const cutoff = freshCutoff();

  const taxonomy = readJson(join(DATA, "taxonomy.json"));
  let ALIAS = {};
  try {
    ALIAS = readJson(join(DATA, "generated", "benchmark-aliases.json")).aliases || {};
  } catch { /* 别名文件可选 */ }
  for (const [from, to] of Object.entries(ALIAS)) {
    if (!isSafeSlug(from) || !isSafeSlug(to)) throw new Error(`非法 benchmark alias：${from} → ${to}`);
  }
  const canon = id => ALIAS[id] || id;
  const vendors = existsSync(join(DATA, "vendors.json")) ? readJson(join(DATA, "vendors.json")) : [];
  const vendorNames = Object.fromEntries((vendors.vendors || vendors || []).map(v => [v.id, v.display_name || v.name]));

  // ---- benchmark 实体 → 兼容视图
  const dir = join(DATA, "benchmarks");
  const benchmarks = readdirSync(dir)
    .filter(f => f.endsWith(".json"))
    .map(f => mapBenchmarkEntity(sanitizePublicText(readJson(join(dir, f)))));
  const byId = Object.fromEntries(benchmarks.map(b => [b.id, b]));

  // ---- release/evidence → benchmark 反向引用视图（含 verified/pending 派生）
  const releases = collectReleases().map(sanitizePublicText);
  const unmatched = new Set();
  for (const r of releases) {
    for (const e of r.benchmark_evidence || []) {
      const benchId = canon(e.benchmark_id);
      const b = byId[benchId];
      if (!b) { unmatched.add(benchId); continue; }
      const verified = e.status === "verified";
      const view = mapReleaseEvidence(e, b);
      const vendorLabel = vendorNames[e.vendor_id] || r.release_title;
      const modelLabel = e.model_name || e.model_id || null;
      // model_name/model_id 与厂商名重复时（如 "智谱 GLM"）不重复拼接
      const label = modelLabel && !vendorLabel.includes(modelLabel)
        ? `${vendorLabel} · ${modelLabel}`
        : vendorLabel;
      // 公开计数只统计窗口内、tier A、厂商自报且通过共享自报判定的 evidence。
      const fresh = Boolean(r.release_date) && r.release_date >= cutoff;
      const publicCount = isSelfReportEvidence(view) && fresh && e.source_tier === "A" && e.attribution_type === "vendor_reported";
      b.adoption.push({
        release: label,
        release_title: r.release_title ?? null,
        release_id: r.id ?? null,
        score: view.chip_display ?? view.display ?? null,
        score_status: view.score_status,
        state: evidenceState(view),
        metric: view.metric,
        unit: view.unit,
        direction: view.direction,
        chip_name: benchmarkChipName(b),
        url: e.source_url ?? null,
        note: e.protocol?.harness ? `harness: ${e.protocol.harness}` : (e.model_variant || null),
        status: e.status ?? "pending",
        tier: e.source_tier ?? null,
        variant: e.benchmark_variant ?? null,
        variant_label: view.variant_label,
        date: r.release_date ?? null,
        fresh,
      });
      if (publicCount) b._verified++;
      else if (verified && isSelfReportEvidence(view)) b._archived++;
      else b._pending++;
    }
  }

  // 保证每个 benchmark 的 adoption 记录无论数据源遍历顺序如何，一律按 release 日期严格倒序
  for (const b of benchmarks) {
    b.adoption.sort((a, b) => (b.date || "").localeCompare(a.date || "") || (a.release_id || "").localeCompare(b.release_id || ""));
  }

  // ---- release 时间轴视图（厂商 → 版本 → blog 证据结构）
  const vendorRegion = Object.fromEntries((vendors.vendors || vendors || []).map(v => [v.id, v.region ?? null]));
  const catNames = Object.fromEntries(taxonomy.categories.map(c => [c.id, c.name]));
  const releaseViews = collectReleases().map(sanitizePublicText).map(r => {
    const evidence = (r.benchmark_evidence || []).map(e => {
      const benchmarkId = canon(e.benchmark_id);
      return mapReleaseEvidence({ ...e, benchmark_id: benchmarkId }, byId[benchmarkId] ?? null);
    });
    const publicEvidence = evidence.filter(isSelfReportEvidence);
    // 模型规格与能力概述：入库时写入 models[]（ingest-releases 技能负责）；
    // 构建期只做派生兜底画像（评测领域分布），保证存量发布也有可读概述。
    const catCount = new Map();
    for (const e of publicEvidence) {
      const cid = byId[e.benchmark_id]?.category;
      if (cid) catCount.set(cid, (catCount.get(cid) || 0) + 1);
    }
    const profileCategories = [...catCount.entries()]
      .sort((a, b) => b[1] - a[1]).slice(0, 4)
      .map(([cid, n]) => ({ id: cid, name: catNames[cid] || cid, count: n }));
    const modelSpecs = (r.models || []).map(m => ({
      id: m.id,
      variant: m.variant ?? null,
      name: m.name || m.id || null,
      params: m.params ?? null,
      context_window: m.context_window ?? null,
      pricing: m.pricing ?? null,
      modalities: m.modalities ?? null,
      capability_summary: m.capability_summary ?? null,
      key_traits: m.key_traits ?? [],
    }));
    return {
      id: r.id,
      vendor_id: r.vendor_id ?? null,
      vendor_label: vendorNames[r.vendor_id] || r.vendor_id || "未知厂商",
      region: vendorRegion[r.vendor_id] ?? null,
      release_title: r.release_title ?? r.id,
      release_date: r.release_date ?? null,
      date_precision: r.date_precision ?? null,
      models: (r.models || []).map(m => m.name || m.id).filter(Boolean),
      model_specs: modelSpecs,
      profile: { evidence_count: publicEvidence.length, categories: profileCategories },
      source_url: (r.primary_sources || [])[0]?.url ?? null,
      source_kind: (r.primary_sources || [])[0]?.kind ?? null,
      status: r.status ?? "pending",
      notes: r.notes ?? null,
      evidence,
      verified: publicEvidence.length,
      pending: evidence.length - publicEvidence.length,
    };
  }).sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""));

  const updated = benchmarks
    .map(b => b.lastVerifiedAt)
    .filter(Boolean)
    .sort()
    .pop() || null;

  const useCases = loadUseCases();

  cache = {
    updated,
    cutoff,
    categories: taxonomy.categories || [],
    vendors: vendors.vendors || vendors || [],
    benchmarks,
    releases: releaseViews,
    useCase: useCases["chinese-longform-writing"] || readJson(join(DATA, "use-cases", "chinese-longform-writing.json")),
    useCases,
    coverage: sanitizePublicText(readJson(join(DATA, "model-coverage.json"))),
    // /choose/ 计分规则登记表（逐项核对后的 0–100 换算 / 仅作参考决定、指标同义写法）
    compareRules: existsSync(join(DATA, "compare-rules.json")) ? readJson(join(DATA, "compare-rules.json")) : null,
    // 发布页对比表里其他模型的分数（同表竞品列，第三方转述：由发布方测得或转引，不算被比较厂商的自报）
    competitorColumns: loadCompetitorColumns(),
    benchmarkAliases: ALIAS,
    _unmatchedEvidenceIds: [...unmatched],
  };
  const readiness = buildReadinessManifest(cache);
  cache.readiness = readiness;
  for (const release of cache.releases) {
    release.readiness = readiness.releases[release.id];
    for (const edge of release.evidence) {
      edge.benchmark_readiness = readiness.benchmarks[edge.benchmark_id] ?? readiness.auto[edge.benchmark_id] ?? null;
    }
  }
  for (const benchmark of cache.benchmarks) benchmark.readiness = readiness.benchmarks[benchmark.id];
  return cache;
}
