#!/usr/bin/env node
/** 校验 ingest-releases 的独立对抗验收回执。 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const CORE = [
  "no_empty_clickable_pages",
  "source_integrity",
  "path_safety",
  "disabled_semantics",
  "rendered_semantics",
  "filter_semantics",
  "public_copy",
  "cache_safety",
];
export const REQUIRED_ATTACKS = [
  "traversal",
  "verified_without_source",
  "pending_with_value",
  "comparison_as_self_report",
  "context_as_score",
  "placeholder_page",
  "missing_anchor",
  "unknown_sample_zero",
  "archive_integrity",
  "stale_dist",
  "missing_links",
  "public_count_contamination",
  "dom_value_missed",
  "external_owner_misattributed",
  "context_chip_rendered",
  "missing_score_green",
  "chip_prefix_duplicate",
  "filter_cohort_leak",
  "rank_direction_reversed",
  "empty_ledger_top",
  "public_copy_leak",
  "stale_hashed_asset",
];
const CHECKPOINT_OUTPUTS = new Set(["data/generated/ingest-checkpoint.json"]);
const ATTACK_RESULTS = new Set(["rejected", "pass"]);

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim().split("\n").filter(Boolean);
}
function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}
function assertInsideRoot(path, label) {
  const full = resolve(ROOT, path);
  // 用 relative 判定包含关系：startsWith(ROOT + "/") 只在 POSIX 分隔符下成立，
  // 在 Windows 上 resolve 产出反斜杠，会把仓内合法路径误判为越界。
  const rel = relative(ROOT, full);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel) || !existsSync(full)) throw new Error(`${label}不存在或越界：${path}`);
  return full;
}

export function verifyReceipt(path) {
  const full = assertInsideRoot(path, "对抗验收回执");
  const receipt = JSON.parse(readFileSync(full, "utf8"));
  if (receipt.verdict !== "pass") throw new Error(`对抗验收未通过：${receipt.verdict}`);
  const base = execFileSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
  if (receipt.base_sha !== base) throw new Error(`回执 base_sha 不匹配：${receipt.base_sha} != ${base}`);

  const criteria = receipt.criteria ?? [];
  for (const id of CORE) {
    const row = criteria.find(item => item.id === id);
    if (!row || row.status !== "pass" || !Array.isArray(row.evidence) || !row.evidence.some(value => typeof value === "string" && value.trim())) {
      throw new Error(`核心验收标准缺少通过证据：${id}`);
    }
  }

  const report = receipt.quality_report;
  if (!report || typeof report.path !== "string" || typeof report.sha256 !== "string") throw new Error("缺少机器质量报告 quality_report");
  const reportPath = assertInsideRoot(report.path, "机器质量报告");
  if (sha256(reportPath) !== report.sha256) throw new Error("机器质量报告哈希不匹配");
  const reportData = JSON.parse(readFileSync(reportPath, "utf8"));
  if (reportData.ok !== true) throw new Error("机器质量报告未通过");
  if (reportData.base_sha && reportData.base_sha !== base) throw new Error("机器质量报告 base_sha 不匹配");

  if (!Array.isArray(receipt.attacks) || !receipt.attacks.length) throw new Error("回执 attacks 不得为空");
  const reportAttacks = new Map((Array.isArray(reportData.attacks) ? reportData.attacks : []).map(item => [item.id, item]));
  for (const id of REQUIRED_ATTACKS) {
    const row = receipt.attacks.find(item => item.id === id);
    if (!row || !ATTACK_RESULTS.has(row.result) || typeof row.evidence !== "string" || !row.evidence.trim()) {
      throw new Error(`攻击反例结果无效或缺少证据：${id}`);
    }
    const machine = reportAttacks.get(id);
    if (!machine || machine.result !== row.result || machine.evidence !== row.evidence) {
      throw new Error(`攻击反例与机器质量报告不一致：${id}`);
    }
  }

  if (!Array.isArray(receipt.files) || !receipt.files.length) throw new Error("回执 files 不得为空");
  const covered = new Set();
  for (const file of receipt.files) {
    const target = assertInsideRoot(file.path, "回执文件");
    covered.add(file.path);
    if (sha256(target) !== file.sha256) throw new Error(`回执后文件已变化：${file.path}`);
  }
  const changed = [...new Set([
    ...git(["diff", "--name-only", "origin/main"]),
    ...git(["diff", "--cached", "--name-only", "origin/main"]),
    ...git(["ls-files", "--others", "--exclude-standard"]),
  ])].filter(file => existsSync(resolve(ROOT, file)) && resolve(ROOT, file) !== full && !CHECKPOINT_OUTPUTS.has(file));
  const missing = changed.filter(file => !covered.has(file));
  if (missing.length) throw new Error(`回执未覆盖全部变更文件：${missing.join(", ")}`);
  return receipt;
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("/verify-receipt.mjs")) {
  try {
    const receipt = verifyReceipt(process.argv[2]);
    console.log(`[receipt] pass · ${receipt.criteria?.length ?? 0} 条标准 · ${receipt.files?.length ?? 0} 个文件哈希`);
  } catch (error) {
    console.error(`[receipt] ${error.message}`);
    process.exit(1);
  }
}
