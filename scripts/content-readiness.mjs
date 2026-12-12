/**
 * 内容就绪策略：模型与评估是否足以生成公开详情页。
 *
 * ready    正式详情页
 * fallback 有真实来源和实质证据，但档案/分数尚不完整
 * missing  无可展示内容；不生成详情页，所有入口必须禁用
 */
const SAFE_SLUG = /^[a-z0-9][a-z0-9-]*$/;
const PLACEHOLDER = /(?:pending\s+placeholder|^placeholder$|待补|待收录|待建|补全中|本发布尚无能力概述|解读待补)/i;

export const isSafeSlug = value => typeof value === "string" && SAFE_SLUG.test(value);
const hasText = value => typeof value === "string" && value.trim().length > 0 && !PLACEHOLDER.test(value.trim());
const hasHttpsSource = value => typeof value === "string" && /^https:\/\//i.test(value);
const hasValue = value => {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return Boolean(value.trim());
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return true;
};
const hasLocator = locator => Boolean(locator && [locator.heading, locator.row, locator.figure, locator.page, locator.quote_snippet].some(value => hasText(String(value ?? ""))));

export function usableEvidence(row) {
  return Boolean(row && hasHttpsSource(row.source_url ?? row.url) && hasLocator(row.locator));
}

export function releaseReadiness(release, candidate = null) {
  const sources = release.primary_sources ?? [];
  const hasSource = sources.some(source => hasHttpsSource(source?.url)) || hasHttpsSource(release.source_url);
  const notes = String(release.notes ?? "");
  if (!hasSource || /(?:PENDING\s+PLACEHOLDER|^PLACEHOLDER\b)/i.test(notes.trim())) {
    return { state: "missing", linkable: false, reason: "缺少可核验的官方来源或记录仍为占位内容" };
  }

  const models = release.model_specs ?? release.models ?? [];
  const hasIdentity = hasText(release.release_title) && Array.isArray(models) && models.length > 0;
  const evidence = release.evidence ?? release.benchmark_evidence ?? [];
  const usableRows = evidence.filter(usableEvidence);
  const hasSubstance = models.some(model => {
    if (typeof model === "string") return false;
    return hasText(model.capability_summary)
      || (Array.isArray(model.key_traits) && model.key_traits.some(hasText))
      || hasValue(model.params)
      || hasValue(model.context_window)
      || hasValue(model.pricing);
  }) || usableRows.length > 0;

  if (!hasIdentity || !hasSubstance) {
    return { state: "missing", linkable: false, reason: "官方来源缺少可展示的模型身份或实质内容" };
  }

  const hasStructuredModels = models.every(model => typeof model !== "string" && model && hasText(model.id) && hasText(model.name));
  if (!hasStructuredModels) {
    return usableRows.length
      ? { state: "fallback", linkable: true, reason: "模型内容真实，但规格记录尚未结构化" }
      : { state: "missing", linkable: false, reason: "模型记录尚未结构化且没有可展示证据" };
  }
  return { state: "ready", linkable: true, reason: null };
}

export function benchmarkReadiness(benchmark, evidenceRows = []) {
  const entity = benchmark?.entity ?? benchmark;
  const profile = entity?.profile;
  const sources = entity?.official_sources ?? profile?.sources ?? [];
  const hasSource = sources.some(source => hasHttpsSource(typeof source === "string" ? source : source?.url));
  const hasDefinition = hasText(entity?.summary) && hasText(entity?.interpretation);
  const hasMetrics = Array.isArray(entity?.metrics) && entity.metrics.some(metric => metric && (hasText(metric.name) || hasText(metric.id)));
  const hasMeasures = Array.isArray(entity?.measures) && entity.measures.some(measure => measure && hasText(measure.area));
  const rows = (evidenceRows ?? []).filter(usableEvidence);

  if (hasSource && hasDefinition && (hasMetrics || hasMeasures)) {
    const v2 = profile?.template === "benchmark-profile/v2";
    return {
      state: v2 || !profile ? "ready" : "fallback",
      linkable: true,
      reason: v2 || !profile ? null : "评估内容真实，但尚未迁移到 benchmark-profile/v2",
    };
  }
  if (rows.length) {
    return { state: "fallback", linkable: true, reason: "有可定位的官方证据，评估定义尚未完整" };
  }
  if (hasSource && (hasDefinition || hasMetrics || hasMeasures)) {
    return { state: "fallback", linkable: true, reason: "评估有实质内容，但来源或定义尚未完整" };
  }
  return { state: "missing", linkable: false, reason: "缺少可展示的评估定义或官方证据" };
}

export function autoBenchmarkReadiness(id, evidenceRows = []) {
  if (!isSafeSlug(id)) return { state: "missing", linkable: false, reason: "评估 id 不是 URL 安全标识" };
  const rows = (evidenceRows ?? []).filter(usableEvidence);
  return rows.length
    ? { state: "fallback", linkable: true, reason: "有可定位的官方证据，评估定义尚未完整" }
    : { state: "missing", linkable: false, reason: "没有可定位的官方证据" };
}

export function buildReadinessManifest(db) {
  const candidates = new Map((db.coverage?.candidates ?? []).map(candidate => [candidate.release_id, candidate]));
  const evidenceByBenchmark = new Map();
  for (const release of db.releases ?? []) {
    for (const edge of release.evidence ?? []) {
      const id = edge.benchmark_id;
      if (!evidenceByBenchmark.has(id)) evidenceByBenchmark.set(id, []);
      evidenceByBenchmark.get(id).push(edge);
    }
  }

  const releases = Object.fromEntries((db.releases ?? []).map(release => [
    release.id,
    releaseReadiness(release, candidates.get(release.id)),
  ]));
  const benchmarks = Object.fromEntries((db.benchmarks ?? []).map(benchmark => [
    benchmark.id,
    benchmarkReadiness(benchmark, evidenceByBenchmark.get(benchmark.id) ?? []),
  ]));
  const entityIds = new Set(Object.keys(benchmarks));
  const auto = Object.fromEntries([...evidenceByBenchmark.entries()]
    .filter(([id]) => !entityIds.has(id))
    .map(([id, rows]) => [id, autoBenchmarkReadiness(id, rows)]));

  return { releases, benchmarks, auto };
}
