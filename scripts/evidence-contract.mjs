/** Evidence 语义变更与状态校验的纯函数合同。 */
export const EXTRACTION_METHODS = new Set(["dom_table", "dom_chart_data", "page_text", "pdf_text", "figure_visual"]);
const SEMANTIC_FIELDS = [
  "status", "attribution_type", "reported_score", "reported_cost", "extraction",
  "include_in_performance", "include_in_self_report", "role", "protocol", "source_url",
  "locator", "comparison_scope", "benchmark_id", "benchmark_variant", "model_id",
  "model_variant", "benchmark_owner", "reported_by", "measured_by",
];

export function evidenceProvenanceRequired(edge, baseEdge = null) {
  if (!baseEdge) return true;
  return SEMANTIC_FIELDS.some(key => JSON.stringify(baseEdge[key]) !== JSON.stringify(edge[key]));
}

export function evidenceStatusErrors(edge, tag = "evidence") {
  const errors = [];
  const status = edge?.reported_score?.score_status;
  if (status === "not_reported" && edge.include_in_performance !== false) {
    errors.push(`${tag}: not_reported 背景事实必须显式 include_in_performance:false`);
  }
  if (status === "not_extracted") {
    const method = edge.extraction?.method;
    if (!["page_text", "figure_visual"].includes(method)) errors.push(`${tag}: not_extracted 仅允许 page_text 或 figure_visual`);
    if (method === "page_text" && edge.status !== "verified") errors.push(`${tag}: page_text 定性结论必须 verified`);
    if (method === "figure_visual" && edge.status !== "pending") errors.push(`${tag}: figure_visual 必须 pending`);
    const checked = edge.extraction?.checked || [];
    if (!checked.includes("dom_table") || !checked.includes("dom_chart_data")) errors.push(`${tag}: not_extracted 必须记录已检查 dom_table 与 dom_chart_data`);
  }
  return errors;
}
