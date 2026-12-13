/**
 * Evidence presentation view model shared by server-rendered and client-rendered pages.
 *
 * Inputs are plain release-evidence objects from load-data.mjs. Optional benchmark
 * context is the benchmark compatibility view (or its entity). All functions are
 * pure; callers decide how to render the returned labels, classes and links.
 */

export const EVIDENCE_STATES = Object.freeze({
  SCORED_TEXT: "scored-text",
  SCORED_CHART: "scored-chart",
  PENDING: "pending",
  UNREPORTED: "unreported",
  CONTEXT: "context",
  DISABLED: "disabled",
});

export const EVIDENCE_STATE_CLASS = Object.freeze({
  [EVIDENCE_STATES.SCORED_TEXT]: "ok",
  [EVIDENCE_STATES.SCORED_CHART]: "chart",
  [EVIDENCE_STATES.PENDING]: "pd",
  [EVIDENCE_STATES.UNREPORTED]: "unreported",
  [EVIDENCE_STATES.CONTEXT]: "context",
  [EVIDENCE_STATES.DISABLED]: "disabled",
});

const CHART_TYPES = new Set(["chart", "figure", "image-transcription"]);
export const PROTOCOL_KEYS = Object.freeze([
  "harness", "tools", "shots", "reasoning_effort", "temperature", "top_p",
  "token_budget", "turn_limit", "time_limit", "run_count", "aggregation", "judge",
]);
const LOWER_UNITS = new Set(["rank", "ranking", "wer", "cer", "latency", "latency_ms", "perplexity"]);
const LOWER_METRIC = /(?:^|[\s_\-])(?:wer|cer|rank|ranking|latency|perplexity|loss|error[\s_-]+rate)(?:$|[\s_\-])|word[\s_-]+error|lower(?:[\s_-]+is)?[\s_-]+better|错误率|名次|越低越好/i;
const text = value => String(value ?? "").trim();
const metricKey = value => text(value).toLowerCase().replace(/-/g, "_").replace(/\s+/g, " ");
const unitKey = value => text(value).toLowerCase() === "%" ? "percent" : text(value).toLowerCase();
const present = value => value !== null && value !== undefined && value !== "";

function scoreOf(evidence) {
  return evidence?.reported_score && typeof evidence.reported_score === "object"
    ? evidence.reported_score
    : (evidence || {});
}

function field(evidence, name, scoreName = name) {
  return present(evidence?.[name]) ? evidence[name] : scoreOf(evidence)[scoreName];
}

/** Stable exclusion codes shared by public counts, weights and validators. */
export function selfReportExclusionReasons(evidence) {
  const reasons = [];
  const scoreStatus = field(evidence, "score_status");
  if (scoreStatus === "not_reported") reasons.push("not_reported");
  else if (scoreStatus !== "reported") reasons.push(scoreStatus === "not_extracted" ? "not_extracted" : "score_not_reported");
  if (evidence?.status !== "verified") reasons.push("pending");
  if (field(evidence, "attribution", "attribution_type") === "comparison_cited") reasons.push("comparison_cited");
  if (evidence?.include_in_self_report === false) reasons.push("include_in_self_report_false");
  if (evidence?.include_in_performance === false) reasons.push("include_in_performance_false");
  if (!Number.isFinite(scoreOf(evidence).value)) reasons.push("missing_value");
  return [...new Set(reasons)];
}

export function isSelfReportEvidence(evidence) {
  return selfReportExclusionReasons(evidence).length === 0;
}

export const isPublicScoreEvidence = isSelfReportEvidence;

/** Protocol completeness is exposed as a boolean; raw protocol stays internal. */
export function protocolComplete(evidence) {
  const protocol = evidence?.protocol;
  if (!protocol || typeof protocol !== "object" || Array.isArray(protocol)) return false;
  return PROTOCOL_KEYS.every(key => {
    const value = protocol[key];
    return value !== null && value !== undefined
      && !(typeof value === "string" && /^(\s*|unknown|not reported|not disclosed|未披露|未知)$/i.test(value));
  });
}

/** Classify an evidence row without treating verification as proof of a reported score. */
export function evidenceState(evidence) {
  if (evidence?.disabled === true || evidence?.status === "disabled") return EVIDENCE_STATES.DISABLED;
  const scoreStatus = field(evidence, "score_status");
  if (evidence?.role === "background" || evidence?.include_in_performance === false || evidence?.evidence_type === "context" || evidence?.is_context === true) return EVIDENCE_STATES.CONTEXT;
  if (scoreStatus === "not_reported") return EVIDENCE_STATES.UNREPORTED;

  const reported = evidence?.status === "verified" && scoreStatus === "reported";
  const score = scoreOf(evidence);
  const hasValue = Number.isFinite(score.value);
  if (!reported || !hasValue) return EVIDENCE_STATES.PENDING;
  return CHART_TYPES.has(evidence?.evidence_type)
    ? EVIDENCE_STATES.SCORED_CHART
    : EVIDENCE_STATES.SCORED_TEXT;
}

/** Official non-reporting is background evidence, never a timeline score chip. */
export function isTimelineEvidence(evidence) {
  const state = evidenceState(evidence);
  return state !== EVIDENCE_STATES.UNREPORTED
    && state !== EVIDENCE_STATES.CONTEXT
    && state !== EVIDENCE_STATES.DISABLED
    && field(evidence, "attribution", "attribution_type") !== "comparison_cited"
    && evidence?.include_in_self_report !== false
    && evidence?.include_in_performance !== false;
}

/** The dimensions that must match before two scores can be compared. */
export function cohortParts(evidence) {
  return [
    text(evidence?.benchmark_id),
    text(field(evidence, "variant", "benchmark_variant")),
    text(field(evidence, "metric")),
    text(field(evidence, "unit")),
    text(field(evidence, "harness") || evidence?.protocol?.harness),
    text(field(evidence, "effort") || evidence?.protocol?.reasoning_effort),
    text(evidence?.comparison_scope),
    text(field(evidence, "attribution", "attribution_type")),
  ];
}

export function cohortKey(evidence) {
  return JSON.stringify(cohortParts(evidence));
}

export function sameCohort(a, b) {
  return cohortKey(a) === cohortKey(b);
}

function matchesCohort(evidence, filter) {
  const cohort = filter?.cohort;
  if (!present(cohort)) return true;
  if (typeof cohort === "string") return cohortKey(evidence) === cohort;
  const parts = cohortParts(evidence);
  if (Array.isArray(cohort)) return cohort.every((value, index) => String(value ?? "") === parts[index]);
  if (typeof cohort === "object") {
    const names = ["benchmark_id", "variant", "metric", "unit", "harness", "effort", "comparison_scope", "attribution"];
    return Object.entries(cohort).every(([key, value]) => {
      const index = names.indexOf(key);
      return index >= 0 && String(value ?? "") === parts[index];
    });
  }
  return false;
}

function metricCandidates(metric) {
  if (typeof metric === "string") return [metric];
  if (!metric || typeof metric !== "object") return [];
  return [metric.id, metric.name, ...(Array.isArray(metric.aliases) ? metric.aliases : [])].filter(present);
}

/** Match only declared names/aliases; no fuzzy pass-rate family matching here. */
export function metricMatches(evidence, metric, aliases = []) {
  const actual = metricKey(field(evidence, "metric"));
  if (!actual) return false;
  const expected = [...metricCandidates(metric), ...(Array.isArray(aliases) ? aliases : [])]
    .filter(present)
    .map(metricKey);
  return expected.includes(actual);
}

/** Resolve the benchmark metric declaration used by an evidence row. */
export function resolveMetric(evidence, benchmark) {
  const metrics = Array.isArray(benchmark?.metrics) ? benchmark.metrics.filter(m => m && typeof m === "object") : [];
  const matched = metrics.find(metric => metricMatches(evidence, metric));
  if (matched) return matched;
  return !text(field(evidence, "metric")) && metrics.length === 1 ? metrics[0] : null;
}

export function normalizeDirection(direction, evidence = {}) {
  const raw = text(direction).toLowerCase();
  if (/参考|reference|not.?rank/.test(raw)) return null;
  if (/lower|越低|越小|少.*好|decreas/.test(raw)) return "lower";
  if (/higher|越高|越大|多.*好|increas/.test(raw)) return "higher";
  if (raw === "min" || raw === "minimize") return "lower";
  if (raw === "max" || raw === "maximize") return "higher";

  const metric = resolveMetric(evidence, evidence.benchmark) || evidence.metric;
  const hint = `${text(field(evidence, "metric"))} ${text(metric?.id)} ${text(metric?.name)}`;
  if (LOWER_UNITS.has(unitKey(field(evidence, "unit") || metric?.unit)) || LOWER_METRIC.test(hint)) return "lower";
  return "higher";
}

/** Resolve row direction first, then its matched benchmark metric, then conservative metric/unit inference. */
export function metricDirection(evidence, benchmark = evidence?.benchmark) {
  const score = scoreOf(evidence);
  const metric = resolveMetric({ ...evidence, benchmark }, benchmark);
  return normalizeDirection(
    field(evidence, "direction") ?? score.direction ?? metric?.direction,
    { ...evidence, metric: metric || field(evidence, "metric") },
  );
}

/** Numeric threshold comparison: ordinary metrics use >=, rank/WER-style metrics use <=. */
export function scoreMeetsThreshold(value, threshold, direction = "higher") {
  if (!Number.isFinite(value) || !Number.isFinite(threshold)) return false;
  const normalized = normalizeDirection(direction);
  if (normalized === "lower") return value <= threshold;
  if (normalized === "higher") return value >= threshold;
  return false;
}

/**
 * Match an evidence row against a score filter.
 * filter: {threshold?, min?, max?, metric?, aliases?, unit?, direction?}
 * The optional third argument supplies benchmark metric aliases/direction.
 */
export function evidenceMatchesFilter(evidence, filter = {}, benchmark = evidence?.benchmark) {
  if (!evidenceState(evidence).startsWith("scored-")) return false;
  if (!matchesCohort(evidence, filter)) return false;
  const score = scoreOf(evidence);
  if (!Number.isFinite(score.value)) return false;
  let filterMetric = null;
  if (present(filter.metric)) {
    const metrics = Array.isArray(benchmark?.metrics) ? benchmark.metrics : [];
    filterMetric = typeof filter.metric === "object"
      ? filter.metric
      : metrics.find(metric => metricMatches({ metric: filter.metric }, metric)) || filter.metric;
    const aliases = [...(Array.isArray(filterMetric?.aliases) ? filterMetric.aliases : []), ...(Array.isArray(filter.aliases) ? filter.aliases : [])];
    if (!metricMatches(evidence, filterMetric, aliases)) return false;
  }
  if (present(filter.unit) && unitKey(field(evidence, "unit")) !== unitKey(filter.unit)) return false;
  if (present(filter.min) && score.value < filter.min) return false;
  if (present(filter.max) && score.value > filter.max) return false;
  if (present(filter.threshold)) {
    const direction = filter.direction ?? filterMetric?.direction ?? metricDirection(evidence, benchmark);
    if (!scoreMeetsThreshold(score.value, filter.threshold, direction)) return false;
  }
  return true;
}

export const passesScoreFilter = evidenceMatchesFilter;

/** Friendly labels never fall back to an internal slug. */
export function benchmarkChipName(benchmark) {
  const explicit = text(benchmark?.chip_name || benchmark?.chipName);
  if (explicit) return explicit;
  return friendlyVariant(text(benchmark?.name).split(":")[0].trim() || benchmark?.id) || "评测未说明";
}

export function metricChipName(metric, evidence) {
  const resolved = typeof metric === "string" || !metric ? resolveMetric(evidence, evidence?.benchmark) || metric : metric;
  const explicit = text(resolved?.chip_name || resolved?.chipName);
  if (explicit) return explicit;
  return friendlyVariant(text(resolved?.name) || (typeof resolved === "string" ? resolved : "")) || "指标未说明";
}

function friendlyVariant(value) {
  const label = text(value);
  return /^[a-z0-9]+(?:[-_][a-z0-9]+)+$/i.test(label) ? label.replace(/[-_]+/g, " ") : label;
}

export function evidenceVariantLabel(evidence) {
  return friendlyVariant(field(evidence, "variant_label", "benchmark_variant") || field(evidence, "variant", "benchmark_variant"));
}

function joinLabel(left, right) {
  if (!right) return left;
  return left.toLowerCase().includes(right.toLowerCase()) ? left : `${left} ${right}`;
}

/** Prefer the purpose-built chip text; display/value are deterministic legacy fallbacks. */
export function scoreChipDisplay(evidence) {
  if (!evidenceState(evidence).startsWith("scored-")) return null;
  const score = scoreOf(evidence);
  const explicit = evidence?.chip_display ?? score.chip_display ?? evidence?.display ?? score.display;
  if (present(explicit) && /\d/.test(String(explicit))) return String(explicit);
  return Number.isFinite(score.value) ? String(score.value) : null;
}

const ATTRIBUTION_LABELS = {
  vendor_reported: "厂商自报",
  third_party_reported: "第三方测得",
  benchmark_owner_reported: "评测方公布",
  site_reproduced: "本站复现",
  comparison_cited: "对比引用",
};

function stateTip(evidence, state) {
  if (state === EVIDENCE_STATES.UNREPORTED) return "官方未公布数值";
  if (state === EVIDENCE_STATES.CONTEXT) return "背景信息，不计模型成绩";
  if (state === EVIDENCE_STATES.DISABLED) return "暂无可公开详情";
  if (state !== EVIDENCE_STATES.PENDING) return "";
  const type = evidence?.evidence_type;
  return CHART_TYPES.has(type) || evidence?.locator?.figure
    ? "官方配图尚未转录出数值"
    : "官方原文尚未转录出数值";
}

/**
 * Build the complete chip view model.
 * context: {benchmark?, showMetric?, owner?, reporter?}
 * Returns {state,label,shortLabel,metricLabel,scoreText,tooltip,colorClass,clickable,timeline}.
 */
export function evidenceChipModel(evidence, context = {}) {
  const state = evidenceState(evidence);
  const benchmark = context.benchmark || evidence?.benchmark || {
    id: evidence?.benchmark_id,
    name: evidence?.benchmark_name,
    chip_name: evidence?.benchmark_chip_name,
    metrics: evidence?.metric_definition ? [evidence.metric_definition] : [],
  };
  const metric = resolveMetric({ ...evidence, benchmark }, benchmark);
  const benchmarkLabel = benchmarkChipName(benchmark);
  const variantLabel = evidenceVariantLabel(evidence);
  const shortLabel = joinLabel(benchmarkLabel, variantLabel);
  const metricLabel = metricChipName(metric || field(evidence, "metric"), { ...evidence, benchmark });
  const labelParts = [];
  if (context.showBenchmark !== false) labelParts.push(shortLabel);
  const score = scoreOf(evidence);
  if (context.showMetric && !present(score.chip_display)) labelParts.push(metricLabel);
  const label = labelParts.filter(Boolean).join(" · ");
  const attribution = field(evidence, "attribution", "attribution_type");
  const tooltip = [
    stateTip(evidence, state) || null,
    metricLabel === "指标未说明" ? null : `指标：${metricLabel}`,
    variantLabel ? `版本：${variantLabel}` : null,
    evidence?.harness || evidence?.protocol?.harness ? `执行框架（harness）：${evidence.harness || evidence.protocol.harness}` : null,
    evidence?.effort || evidence?.protocol?.reasoning_effort ? `推理档位（effort）：${evidence.effort || evidence.protocol.reasoning_effort}` : null,
    context.owner || evidence?.owner ? `模型：${context.owner || evidence.owner}` : null,
    context.reporter || evidence?.reporter ? `报告方：${context.reporter || evidence.reporter}` : null,
    ATTRIBUTION_LABELS[attribution] || null,
  ].filter(Boolean).join(" · ");
  const disabled = state === EVIDENCE_STATES.DISABLED || evidence?.benchmark_readiness?.linkable === false;
  return {
    state,
    label,
    shortLabel,
    metricLabel,
    scoreText: scoreChipDisplay(evidence) ?? "-",
    tooltip,
    colorClass: EVIDENCE_STATE_CLASS[state],
    clickable: !disabled && state.startsWith("scored-") && present(evidence?.benchmark_id),
    timeline: isTimelineEvidence(evidence),
  };
}
