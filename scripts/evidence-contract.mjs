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

export function attributionOwnerErrors(edge, benchmark, tag = "evidence") {
  const declared = String(edge?.benchmark_owner || "").trim().toLowerCase();
  const publisher = String(benchmark?.profile?.header?.publisher?.v || benchmark?.publisher || "").trim().toLowerCase();
  if (!declared || !publisher || /未核实|未知|not disclosed|unknown/i.test(publisher)) return [];
  const tokens = value => new Set(value.split(/[^a-z0-9一-鿿]+/).filter(token => token.length > 1));
  const a = tokens(declared);
  const b = tokens(publisher);
  if (!a.size || !b.size) return [];
  const smaller = a.size <= b.size ? a : b;
  const larger = a.size <= b.size ? b : a;
  if ([...smaller].every(token => larger.has(token))) return [];
  return [`${tag}: benchmark_owner=${edge.benchmark_owner} 与评测发布方 ${benchmark.profile?.header?.publisher?.v || benchmark.publisher} 不一致`];
}

export function evidenceStatusErrors(edge, tag = "evidence") {
  const errors = [];
  const status = edge?.reported_score?.score_status;
  if (edge?.extraction && ["dom_table", "dom_chart_data", "pdf_text"].includes(edge.extraction.method) && status !== "reported" && status !== "not_reported") {
    errors.push(`${tag}: DOM/嵌入数据/PDF 文本层命中数值时不得标 ${status || "未声明状态"}`);
  }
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
