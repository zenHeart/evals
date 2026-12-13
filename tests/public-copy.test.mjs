import test from "node:test";
import assert from "node:assert/strict";
import { findInternalTerms, findVisibleInternalTerms, publicCopyErrors } from "../scripts/public-copy.mjs";
import { sanitizePublicText } from "../scripts/public-text.mjs";

test("public copy lint catches internal process phrases but allows OCR capability", () => {
  assert.deepEqual(findInternalTerms("本批按纪律不建 evidence 行，视觉转写待人工核验"), ["按纪律", "本批", "不建 evidence 行", "视觉转写", "待人工核验"]);
  assert.deepEqual(findInternalTerms("模型支持 OCR 与图像理解"), []);
  assert.equal(publicCopyErrors("证据账本", "summary").length, 1);
  assert.equal(publicCopyErrors("状态记为 pending", "summary").length, 1);
  assert.deepEqual(findVisibleInternalTerms('<div>pending official_results</div><script>"pending"</script>'), ["pending", "official_results"]);
});

test("public text sanitizer is idempotent and does not leave punctuation debris", () => {
  const once = sanitizePublicText("本批按纪律只记 notes；非 OCR，视觉转写待人工核验。");
  const twice = sanitizePublicText(once);
  assert.equal(twice, once);
  assert.doesNotMatch(once, /，；|；；|（\s*\)|\(\s*\)/);
});
