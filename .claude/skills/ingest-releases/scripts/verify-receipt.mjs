#!/usr/bin/env node
/** 校验 ingest-releases 的独立对抗验收回执。 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const CORE = ["no_empty_clickable_pages", "source_integrity", "path_safety", "disabled_semantics"];
export const RECEIPT_ATTACKS = [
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
];
const CHECKPOINT_OUTPUTS = new Set(["data/generated/ingest-checkpoint.json"]);
const ATTACK_RESULTS = new Set(["rejected", "pass"]);

function git(args) {
  return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim().split("\n").filter(Boolean);
}

export function verifyReceipt(path) {
  const full = resolve(ROOT, path);
  if (!existsSync(full)) throw new Error(`对抗验收回执不存在：${path}`);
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
  if (!Array.isArray(receipt.attacks) || !receipt.attacks.length) throw new Error("回执 attacks 不得为空");
  for (const id of RECEIPT_ATTACKS) {
    const row = receipt.attacks.find(item => item.id === id);
    if (!row || !ATTACK_RESULTS.has(row.result) || typeof row.evidence !== "string" || !row.evidence.trim()) {
      throw new Error(`攻击反例结果无效或缺少证据：${id}`);
    }
  }
  if (!Array.isArray(receipt.files) || !receipt.files.length) throw new Error("回执 files 不得为空");
  const covered = new Set();
  for (const file of receipt.files) {
    const target = resolve(ROOT, file.path);
    if (!target.startsWith(ROOT + "/") || !existsSync(target)) throw new Error(`回执文件不存在或越界：${file.path}`);
    covered.add(file.path);
    const hash = createHash("sha256").update(readFileSync(target)).digest("hex");
    if (hash !== file.sha256) throw new Error(`回执后文件已变化：${file.path}`);
  }
  const changed = [...new Set([
    ...git(["diff", "--name-only", "origin/main"]),
    ...git(["diff", "--cached", "--name-only", "origin/main"]),
    ...git(["ls-files", "--others", "--exclude-standard"]),
  ])].filter(file => resolve(ROOT, file) !== full && !CHECKPOINT_OUTPUTS.has(file));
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
