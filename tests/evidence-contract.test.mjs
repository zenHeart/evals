import test from "node:test";
import assert from "node:assert/strict";
import { attributionOwnerErrors, evidenceProvenanceRequired, evidenceStatusErrors } from "../scripts/evidence-contract.mjs";

const base = {
  id: "edge",
  benchmark_id: "benchmark",
  status: "verified",
  reported_score: { value: 80, score_status: "reported" },
  extraction: { method: "dom_table", checked: ["dom_table"] },
  benchmark_owner: "Owner",
  reported_by: "vendor",
  measured_by: null,
};

test("provenance is required for every semantic or source field change", () => {
  assert.equal(evidenceProvenanceRequired(base, base), false);
  for (const patch of [
    { benchmark_id: "other" },
    { reported_cost: { value: 4.4 } },
    { protocol: { harness: "new" } },
    { source_url: "https://example.org/new" },
    { locator: { row: "new" } },
    { comparison_scope: "comparable" },
    { benchmark_variant: "v2" },
  ]) assert.equal(evidenceProvenanceRequired({ ...base, ...patch }, base), true, JSON.stringify(patch));
  assert.equal(evidenceProvenanceRequired(base, null), true);
});

test("not_reported requires explicit performance opt-out", () => {
  const edge = { ...base, reported_score: { value: null, score_status: "not_reported" } };
  assert.ok(evidenceStatusErrors(edge, "edge").some(error => error.includes("include_in_performance:false")));
  assert.deepEqual(evidenceStatusErrors({ ...edge, include_in_performance: false }, "edge"), []);
});

test("dom table values cannot be marked not_extracted", () => {
  const edge = { ...base, reported_score: { value: null, score_status: "not_extracted" }, extraction: { method: "dom_table", checked: ["dom_table"] } };
  assert.ok(evidenceStatusErrors(edge, "edge").some(error => error.includes("DOM/嵌入数据/PDF 文本层命中数值时不得标")));
});

test("external benchmark owner cannot be misattributed to the release vendor", () => {
  const benchmark = { profile: { header: { publisher: { v: "Artificial Analysis" } } } };
  assert.ok(attributionOwnerErrors({ ...base, benchmark_owner: "OpenAI" }, benchmark, "edge").some(error => error.includes("不一致")));
  assert.deepEqual(attributionOwnerErrors({ ...base, benchmark_owner: "Artificial Analysis" }, benchmark, "edge"), []);
});

test("not_extracted only allows checked page text or pending figure visual", () => {
  const edge = { ...base, reported_score: { value: null, score_status: "not_extracted" }, extraction: { method: "dom_table", checked: ["dom_table"] } };
  assert.ok(evidenceStatusErrors(edge, "edge").some(error => error.includes("仅允许 page_text 或 figure_visual")));
  const pageText = { ...edge, extraction: { method: "page_text", checked: ["dom_table", "dom_chart_data", "page_text"] } };
  assert.deepEqual(evidenceStatusErrors(pageText, "edge"), []);
  const figure = { ...edge, status: "pending", extraction: { method: "figure_visual", checked: ["dom_table", "dom_chart_data"] } };
  assert.deepEqual(evidenceStatusErrors(figure, "edge"), []);
});
