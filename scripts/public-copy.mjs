/** 公开文案内部术语扫描：仅使用高信号短语，避免误伤 OCR 等正常能力名。 */
const STRONG_TERMS = [
  "证据账本",
  "证据口径",
  "按纪律",
  "本批",
  "不建 evidence 行",
  "不建行",
  "只记 notes",
  "视觉转写",
  "待人工核验",
  "尚未人工核验",
  "vega-lite data.values",
  "逐格机读",
  "非 OCR",
  "窗口起点",
  "已核验",
  "待核验",
];

export function findInternalTerms(value) {
  const text = String(value ?? "");
  return STRONG_TERMS.filter(term => text.toLowerCase().includes(term.toLowerCase()));
}

export function publicCopyErrors(value, label) {
  return findInternalTerms(value).map(term => `${label}: 公开文案包含内部术语「${term}」`);
}
