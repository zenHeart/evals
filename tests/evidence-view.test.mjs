import test from "node:test";
import assert from "node:assert/strict";
import {
  EVIDENCE_STATES,
  EVIDENCE_STATE_CLASS,
  benchmarkChipName,
  cohortKey,
  evidenceChipModel,
  evidenceMatchesFilter,
  evidenceState,
  isSelfReportEvidence,
  isTimelineEvidence,
  metricChipName,
  metricDirection,
  metricMatches,
  protocolComplete,
  sameCohort,
  scoreMeetsThreshold,
  selfReportExclusionReasons,
} from "../scripts/evidence-view.mjs";
import { chipBenchName, chipScoreText, evidenceHTML, evidenceStateClass as modelEvidenceStateClass } from "../scripts/model-ui.mjs";
import { mapBenchmarkEntity as loadBenchmark, mapReleaseEvidence, mapReleaseEvidence as loadEvidence, publicEvidenceView } from "../scripts/load-data.mjs";

const scored = extra => ({
  id: "edge",
  benchmark_id: "benchmark",
  variant: "v1",
  metric: "accuracy",
  unit: "percent",
  value: 80,
  display: "80%",
  status: "verified",
  score_status: "reported",
  evidence_type: "text",
  ...extra,
});

const benchmark = {
  id: "benchmark",
  name: "Benchmark: a long subtitle",
  chip_name: "BB",
  metrics: [
    { id: "accuracy", name: "Accuracy", chip_name: "ACC", aliases: ["task accuracy"], direction: "higher" },
    { id: "wer", name: "Word Error Rate", chip_name: "WER", aliases: ["word-error-rate"], direction: "lower" },
  ],
};

test("six evidence states have stable non-green classes for unreported and unextracted rows", () => {
  const cases = [
    [scored(), EVIDENCE_STATES.SCORED_TEXT, "ok"],
    [scored({ evidence_type: "chart" }), EVIDENCE_STATES.SCORED_CHART, "chart"],
    [scored({ status: "pending", score_status: "not_extracted", value: null, display: null }), EVIDENCE_STATES.PENDING, "pd"],
    [scored({ score_status: "not_reported", value: null, display: null }), EVIDENCE_STATES.UNREPORTED, "unreported"],
    [scored({ evidence_type: "context" }), EVIDENCE_STATES.CONTEXT, "context"],
    [scored({ disabled: true }), EVIDENCE_STATES.DISABLED, "disabled"],
    [scored({ value: null, display: "80%" }), EVIDENCE_STATES.PENDING, "pd"],
  ];
  for (const [row, state, colorClass] of cases) {
    assert.equal(evidenceState(row), state);
    assert.equal(EVIDENCE_STATE_CLASS[state], colorClass);
    assert.equal(evidenceChipModel(row, { benchmark }).colorClass, colorClass);
  }
  assert.equal(modelEvidenceStateClass(scored({ score_status: "not_reported", value: null, display: null })), "unreported");
  assert.equal(modelEvidenceStateClass(scored({ status: "pending", score_status: "not_extracted", value: null, display: null })), "pd");
});

test("not_reported never enters timeline chips even when the source is verified", () => {
  const row = scored({ score_status: "not_reported", value: null, display: null });
  assert.equal(isTimelineEvidence(row), false);
  const chip = evidenceChipModel(row, { benchmark });
  assert.equal(chip.timeline, false);
  assert.equal(chip.scoreText, "-");
  assert.equal(chip.clickable, false);
  assert.match(chip.tooltip, /官方未公布数值/);
  assert.equal(chipScoreText(row), "-");
  assert.equal(isTimelineEvidence(scored({ evidence_type: "context" })), false);
  assert.equal(isTimelineEvidence(scored({ role: "background", include_in_performance: false })), false);
});

test("self-report eligibility excludes unreported, pending, comparison and opt-out rows", () => {
  assert.equal(isSelfReportEvidence(scored()), true);
  const cases = [
    [scored({ score_status: "not_reported", value: null, display: null }), "not_reported"],
    [scored({ status: "pending", score_status: "not_extracted", value: null, display: null }), "pending"],
    [scored({ attribution: "comparison_cited" }), "comparison_cited"],
    [scored({ include_in_self_report: false }), "include_in_self_report_false"],
    [scored({ include_in_performance: false }), "include_in_performance_false"],
  ];
  for (const [row, reason] of cases) {
    assert.equal(isSelfReportEvidence(row), false);
    assert.ok(selfReportExclusionReasons(row).includes(reason), reason);
  }
  assert.equal(isTimelineEvidence(scored({ attribution: "comparison_cited" })), false);
  assert.equal(isTimelineEvidence(scored({ include_in_self_report: false })), false);
});

test("protocol completeness is shared and public evidence omits raw internals", () => {
  const protocol = Object.fromEntries([
    "harness", "tools", "shots", "reasoning_effort", "temperature", "top_p",
    "token_budget", "turn_limit", "time_limit", "run_count", "aggregation", "judge",
  ].map(key => [key, key === "tools" ? [] : "fixed"]));
  const row = scored({
    protocol,
    locator: { row: "SECRET_LOCATOR" },
    notes: "SECRET_INTERNAL notes",
    extraction: { method: "dom_table", checked: ["dom_table"] },
    temperature: 0.7,
    topP: 0.9,
    variant_label: "DOM 真表格",
  });
  assert.equal(protocolComplete(row), true);
  assert.equal(protocolComplete({ ...row, protocol: { ...protocol, judge: "unknown" } }), false);
  const raw = mapReleaseEvidence(row, benchmark);
  const publicView = publicEvidenceView(raw);
  for (const key of ["notes", "locator", "protocol", "extraction", "temperature", "topP"])
    assert.equal(Object.hasOwn(publicView, key), false, key);
  assert.equal(publicView.locator_present, true);
  assert.equal(publicView.protocol_complete, true);
  assert.match(publicView.protocol_fingerprint, /^[a-f0-9]{64}$/);
  assert.equal(publicView.variant_label, "官方表格");
  const html = evidenceHTML([raw]);
  assert.doesNotMatch(html, /SECRET_LOCATOR|SECRET_INTERNAL|dom_table/);
});

test("score thresholds use >= normally and <= for rank/WER-style metrics", () => {
  assert.equal(scoreMeetsThreshold(80, 80, "higher"), true);
  assert.equal(scoreMeetsThreshold(79, 80, "higher"), false);
  assert.equal(scoreMeetsThreshold(4, 5, "lower"), true);
  assert.equal(scoreMeetsThreshold(6, 5, "lower"), false);
  assert.equal(metricDirection(scored({ metric: "median_rank", unit: "rank", value: 4 })), "lower");
  assert.equal(metricDirection(scored({ metric: "WER", unit: "percent", value: 12 })), "lower");
  assert.equal(metricDirection(scored({ metric: "word_error_rate", unit: "percent", value: 12 })), "lower");
  assert.equal(metricDirection(scored({ metric: "lower is better", unit: "percent", value: 12 })), "lower");
  assert.equal(metricDirection(scored({ metric: "accuracy", unit: "percent", value: 80 })), "higher");

  const wer = scored({ metric: "word-error-rate", unit: "percent", value: 12 });
  assert.equal(evidenceMatchesFilter(wer, { metric: "wer", unit: "%", threshold: 15 }, benchmark), true);
  assert.equal(evidenceMatchesFilter(wer, { metric: "wer", threshold: 10 }, benchmark), false);
  assert.equal(evidenceMatchesFilter(scored({ metric: "task accuracy", value: 80 }), { metric: "accuracy", threshold: 80 }, benchmark), true);
  assert.equal(evidenceMatchesFilter(scored({ metric: "other", value: 80 }), { metric: "accuracy" }, benchmark), false);
  assert.equal(metricMatches(scored({ metric: "task accuracy" }), benchmark.metrics[0]), true);
  assert.equal(evidenceMatchesFilter(scored({ metric: "score", value: 12 }), {
    metric: { id: "score", name: "Score", direction: "lower" }, threshold: 15,
  }), true, "filter metric direction is authoritative when benchmark context is absent");
});

test("cohort key includes all eight comparison dimensions and isolates every changed field", () => {
  const base = scored({
    harness: "harness-a",
    effort: "high",
    comparison_scope: "only_same_protocol",
    attribution: "vendor_reported",
  });
  assert.equal(sameCohort(base, { ...base }), true);
  const changes = {
    benchmark_id: "other",
    variant: "v2",
    metric: "precision",
    unit: "score",
    harness: "harness-b",
    effort: "low",
    comparison_scope: "comparable",
    attribution: "third_party_reported",
  };
  for (const [key, value] of Object.entries(changes)) {
    assert.notEqual(cohortKey({ ...base, [key]: value }), cohortKey(base), key);
  }
  assert.equal(cohortKey({ ...base, score_status: "not_reported" }), cohortKey(base), "score status is not a cohort dimension");
});

test("score filters require the full cohort and use the declared direction", () => {
  const row = scored({ benchmark_id: "terminalbench", variant: "4.1", metric: "resolution_rate", value: 67.3, harness: "AA", effort: "medium" });
  const filter = { cohort: cohortKey(row), threshold: 60, direction: "higher" };
  assert.equal(evidenceMatchesFilter(row, filter), true);
  assert.equal(evidenceMatchesFilter({ ...row, variant: "2.0" }, filter), false);
  assert.equal(evidenceMatchesFilter({ ...row, harness: "Terminus" }, filter), false);
  const rank = scored({ benchmark_id: "rank", variant: "human", metric: "median_rank", unit: "rank", value: 12 });
  assert.equal(evidenceMatchesFilter(rank, { cohort: cohortKey(rank), threshold: 5, direction: "lower" }), false);
  assert.equal(evidenceMatchesFilter({ ...rank, value: 4 }, { cohort: cohortKey(rank), threshold: 5, direction: "lower" }), true);
});

test("chip labels can omit the benchmark prefix for single-benchmark releases", () => {
  const chip = evidenceChipModel(scored({ metric: "accuracy", variant_label: "Main" }), { benchmark, showMetric: true, showBenchmark: false });
  assert.equal(chip.label, "ACC");
  assert.equal(chip.shortLabel, "BB Main");
});

test("chip labels prefer explicit display fields and never expose internal slugs as friendly text", () => {
  assert.equal(benchmarkChipName(benchmark), "BB");
  assert.equal(benchmarkChipName({ name: "Benchmark: long subtitle" }), "Benchmark");
  assert.equal(benchmarkChipName({ id: "raw-benchmark-slug" }), "raw benchmark slug");
  assert.equal(metricChipName(benchmark.metrics[1]), "WER");
  assert.equal(metricChipName("word-error-rate"), "word error rate");
  assert.equal(chipBenchName(undefined, "raw-benchmark-slug", "no-tools"), "评测未说明 no tools");

  const chip = evidenceChipModel(scored({
    metric: "word-error-rate",
    variant_label: "Streaming",
    chip_display: "12.0%",
    owner: "Model A",
    reporter: "Benchmark Team",
  }), { benchmark, showMetric: true });
  assert.equal(chip.shortLabel, "BB Streaming");
  assert.equal(chip.label, "BB Streaming");
  assert.equal(chip.metricLabel, "WER");
  assert.equal(chip.scoreText, "12.0%");
  assert.match(chip.tooltip, /Model A/);
  assert.match(chip.tooltip, /Benchmark Team/);
  const invalidDisplay = evidenceChipModel(scored({ chip_display: "N/A" }), { benchmark });
  assert.equal(invalidDisplay.scoreText, "80");
  assert.equal(invalidDisplay.colorClass, "ok");
});

test("release evidence mapping passes optional presentation fields and deterministic legacy fallbacks", () => {
  const edge = scored({
    benchmark_id: "benchmark",
    model_variant: "model-variant",
    variant_label: "Streaming",
    metric: "word-error-rate",
    unit: "percent",
    evidence_type: "chart",
    extraction: { method: "manual" },
    owner: "Model A",
    reporter: "Benchmark Team",
    harness: "harness-a",
    effort: "high",
    comparison_scope: "only_same_protocol",
    attribution_type: "third_party_reported",
    reported_score: {
      value: 12,
      display: "12%",
      chip_display: "12.0%",
      metric: "word-error-rate",
      unit: "percent",
      score_status: "reported",
    },
  });
  const mapped = mapReleaseEvidence(edge, benchmark);
  assert.equal(mapped.benchmark_chip_name, "BB");
  assert.equal(mapped.metric_chip_name, "WER");
  assert.deepEqual(mapped.metric_aliases, ["word-error-rate"]);
  assert.equal(mapped.direction, "lower");
  assert.equal(mapped.model_variant, "model-variant");
  assert.equal(mapped.variant_label, "Streaming");
  assert.equal(mapped.chip_display, "12.0%");
  assert.deepEqual(mapped.extraction, { method: "manual" });
  assert.equal(mapped.owner, "Model A");
  assert.equal(mapped.reporter, "Benchmark Team");
  assert.equal(mapped.harness, "harness-a");
  assert.equal(mapped.effort, "high");
  assert.equal(mapped.attribution, "third_party_reported");
  assert.deepEqual(loadEvidence(edge, benchmark), mapped);

  const legacy = mapReleaseEvidence(scored({ benchmark_id: "raw-benchmark-slug" }));
  assert.equal(legacy.benchmark_chip_name, null);
  assert.equal(legacy.metric_chip_name, null);
  assert.deepEqual(legacy.metric_aliases, []);
  assert.equal(legacy.chip_display, null);
  assert.equal(evidenceChipModel(legacy).shortLabel, "raw benchmark slug v1");
  assert.equal(evidenceChipModel(legacy).metricLabel, "accuracy");
  assert.equal(loadBenchmark(benchmark).chipName, "BB");

  const stale = mapReleaseEvidence({
    id: "stale", benchmark_id: "raw-benchmark-slug", status: "pending", value: 90.8,
    reported_score: { value: null, display: null, metric: "accuracy", unit: "percent", score_status: "not_extracted" },
  });
  assert.equal(stale.value, null, "reported_score is authoritative; stale top-level values cannot resurrect a score");
  assert.equal(evidenceState(stale), EVIDENCE_STATES.PENDING);
});
