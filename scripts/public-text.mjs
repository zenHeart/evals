const REPLACEMENTS = [
  [/DOM 真表格(?:逐格机读)?/g, "官方表格"],
  [/DOM 真表/g, "官方表格"],
  [/DOM 表格/g, "官方表格"],
  [/逐格机读/g, "逐项读取"],
  [/可逐格机读/g, "可逐项读取"],
  [/非位图读图、非 OCR/g, ""],
  [/非读图、非 OCR/g, ""],
  [/非读图估数/g, ""],
  [/而非读图/g, "而非进行图像读取"],
  [/数值不可机读/g, "数值无法直接读取"],
  [/不可机读/g, "无法直接读取"],
  [/非 OCR/g, ""],
  [/只建自己模型行、竞品列入 notes/g, "仅记录本模型成绩，竞品值仅作对照"],
  [/竞品列入 notes/g, "竞品值仅作对照"],
  [/只建自己模型行/g, "仅记录本模型成绩"],
  [/不建 comparison_cited 行/g, "不单独形成对比引用"],
  [/comparison_cited/g, "对比引用"],
  [/账本/g, "档案"],
  [/只记 notes/g, "仅作说明"],
  [/只入 notes/g, "仅作说明"],
  [/本行 notes/g, "本行说明"],
  [/已核验的引用/g, "引用"],
  [/不另建行/g, "不单独形成成绩"],
  [/不建行/g, "不单独形成成绩"],
  [/证据口径/g, "读数说明"],
  [/未建行项/g, "未作为成绩的项目"],
  [/本批未收录/g, "本页未收录"],
  [/按纪律挂起/g, "未展示"],
  [/不建 evidence 行/g, "不单独形成成绩记录"],
  [/evidence 行/g, "成绩记录"],
  [/按纪律/g, ""],
  [/本批/g, "本次"],
  [/视觉转写/g, "图像读取"],
  [/待人工核验/g, "待核对"],
  [/尚未人工核验/g, "尚未核对"],
  [/vega-lite data\.values/g, "页面内嵌数据"],
  [/official_results/g, "官方结果快照"],
  [/窗口起点/g, "起始日期"],
];

const PRESERVE_KEYS = new Set([
  "id", "cite", "cites", "url", "source_url", "kind", "template", "status",
  "score_status", "sample_count_status", "date_precision", "currency",
  "unit", "metric", "direction", "severity", "attribution", "attribution_type",
  "evidence_type", "source_kind", "source_tier", "classification",
  "discovery_status", "archive_status", "evidence_status", "comparison_scope",
]);

export function sanitizePublicText(value) {
  if (typeof value === "string") {
    let out = value;
    for (const [pattern, replacement] of REPLACEMENTS) out = out.replace(pattern, replacement);
    return out
      .replace(/，；/g, "；")
      .replace(/；；/g, "；")
      .replace(/（\s*）/g, "")
      .replace(/\(\s*\)/g, "");
  }
  if (Array.isArray(value)) return value.map(sanitizePublicText);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key,
      PRESERVE_KEYS.has(key) || key.endsWith("_id") ? item : sanitizePublicText(item),
    ]));
  }
  return value;
}

export function sanitizeBenchmarkPublicText(value) {
  if (typeof value === "string") return sanitizePublicText(value.replace(/pending/gi, "暂未取得数值").replace(/official_results/g, "官方结果快照"));
  if (Array.isArray(value)) return value.map(sanitizeBenchmarkPublicText);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key,
      PRESERVE_KEYS.has(key) || key.endsWith("_id") ? item : sanitizeBenchmarkPublicText(item),
    ]));
  }
  return value;
}
