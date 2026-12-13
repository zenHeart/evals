#!/usr/bin/env node
/** 生成 ingest 对抗回执引用的机器质量报告。 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { REQUIRED_ATTACKS } from "../.claude/skills/ingest-releases/scripts/verify-receipt.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2];
if (!out) {
  console.error("用法: node scripts/quality-report.mjs <report-path>");
  process.exit(1);
}
const full = resolve(ROOT, out);
if (!full.startsWith(ROOT + "/")) throw new Error("报告路径越界");
const testChecks = output => [...output.matchAll(/^✔\s+(.+)$/gm)]
  .map(match => match[1].replace(/\s+\([\d.]+ms\)$/, "").trim());
const gates = [
  ["tests", "npm", ["test"]],
  ["attack_suite", "node", ["--test", "tests/evidence-contract.test.mjs", "tests/evidence-view.test.mjs", "tests/benchmark-profile.test.mjs", "tests/timeline-render.test.mjs", "tests/public-copy.test.mjs", "tests/timeline-cache.test.mjs", "tests/ingest-receipt.test.mjs", "tests/model-compare.test.mjs"]],
  ["sync_skills", "npm", ["run", "sync:skills:check"]],
  ["skill_evals", "npm", ["run", "validate:skill:evals"]],
  ["validate_data", "npm", ["run", "validate:data"]],
  ["validate_content", "npm", ["run", "validate:content:quality"]],
  ["build", "npm", ["run", "build"]],
  ["site_semantics", "npm", ["run", "validate:site"]],
  ["site_smoke", "npm", ["run", "smoke:site"]],
  ["validate_fair", "npm", ["run", "validate:fair"]],
];
const base = execFileSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
const results = [];
let ok = true;
for (const [id, command, args] of gates) {
  const started = new Date().toISOString();
  try {
    const output = execFileSync(command, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    const checks = testChecks(output);
    results.push({ id, ok: true, started, finished: new Date().toISOString(), checks, output_tail: output.trim().split("\n").slice(-20).join("\n") });
  } catch (error) {
    ok = false;
    const stdout = String(error.stdout || "");
    const checks = testChecks(stdout);
    results.push({ id, ok: false, started, finished: new Date().toISOString(), checks, output_tail: stdout.trim().split("\n").slice(-20).join("\n"), error: String(error.stderr || error.message).trim().split("\n").slice(-20).join("\n") });
  }
}
const attackGates = {
  traversal: "validate_content",
  verified_without_source: "validate_content",
  pending_with_value: "validate_content",
  comparison_as_self_report: "attack_suite",
  context_as_score: "attack_suite",
  placeholder_page: "site_semantics",
  missing_anchor: "site_semantics",
  unknown_sample_zero: "attack_suite",
  archive_integrity: "validate_content",
  stale_dist: "site_semantics",
  missing_links: "site_semantics",
  public_count_contamination: "attack_suite",
  dom_value_missed: "attack_suite",
  external_owner_misattributed: "attack_suite",
  context_chip_rendered: "attack_suite",
  missing_score_green: "site_semantics",
  chip_prefix_duplicate: "attack_suite",
  filter_cohort_leak: "attack_suite",
  rank_direction_reversed: "attack_suite",
  empty_ledger_top: "attack_suite",
  public_copy_leak: "attack_suite",
  stale_hashed_asset: "attack_suite",
};
const attackTests = {
  comparison_as_self_report: "self-report eligibility excludes unreported, pending, comparison and opt-out rows",
  context_as_score: "not_reported never enters timeline chips even when the source is verified",
  unknown_sample_zero: "v2 unknown sample count renders as undisclosed, never zero",
  public_count_contamination: "公开权重统一排除未公布、待核验、竞品引用与显式退出记录",
  dom_value_missed: "dom table values cannot be marked not_extracted",
  external_owner_misattributed: "external benchmark owner cannot be misattributed to the release vendor",
  context_chip_rendered: "AlphaFold context fact is absent from timeline and chips use friendly short labels",
  chip_prefix_duplicate: "PSIVal keeps effort groups distinct without repeating the same label",
  filter_cohort_leak: "score filters require the full cohort and use the declared direction",
  rank_direction_reversed: "score thresholds use >= normally and <= for rank/WER-style metrics",
  empty_ledger_top: "v2 header and ladder share top summary while latest follows release date",
  public_copy_leak: "public copy lint catches internal process phrases but allows OCR capability",
  stale_hashed_asset: "timeline data uses a stable path with a content hash query",
};
const checksByGate = new Map(results.map(result => [result.id, result.checks || []]));
const attacks = REQUIRED_ATTACKS.map(id => {
  const gate = attackGates[id];
  const testName = attackTests[id];
  const testPassed = !testName || checksByGate.get(gate).includes(testName);
  return {
    id,
    result: ok && testPassed ? "rejected" : "vulnerable",
    evidence: testName ? `${gate}:${testName}` : `${gate}:pass`,
  };
});
const reportOk = ok && attacks.every(attack => attack.result === "rejected");
const report = {
  ok: reportOk,
  base_sha: base,
  generated_at: new Date().toISOString(),
  gates: results,
  attacks,
  note: "攻击结果由本报告的实际门禁运行生成；adversarial receipt 必须逐项引用并匹配这些攻击记录。",
};
mkdirSync(dirname(full), { recursive: true });
writeFileSync(full, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ ok: reportOk, report: out, sha256: createHash("sha256").update(readFileSync(full)).digest("hex") }, null, 2));
process.exit(reportOk ? 0 : 1);
