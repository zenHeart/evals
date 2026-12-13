import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { verifyReceipt, REQUIRED_ATTACKS } from "../.claude/skills/ingest-releases/scripts/verify-receipt.mjs";

const root = process.cwd();
const dir = join(root, "docs", "handoff", "ingest-acceptance");
const receiptPath = join(dir, ".test-receipt.json");
const reportPath = join(dir, ".test-quality.json");
const checkpointOutputs = new Set(["data/generated/ingest-checkpoint.json"]);
const core = ["no_empty_clickable_pages", "source_integrity", "path_safety", "disabled_semantics", "rendered_semantics", "filter_semantics", "public_copy", "cache_safety"];

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim().split("\n").filter(Boolean);
}
function changedFiles() {
  return [...new Set([
    ...git(["diff", "--name-only", "origin/main"]),
    ...git(["diff", "--cached", "--name-only", "origin/main"]),
    ...git(["ls-files", "--others", "--exclude-standard"]),
  ])].filter(file => existsSync(join(root, file)) && file !== "docs/handoff/ingest-acceptance/.test-receipt.json" && !checkpointOutputs.has(file));
}
function qualityReport() {
  const base = execFileSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
  writeFileSync(reportPath, JSON.stringify({
    ok: true,
    base_sha: base,
    gates: ["tests", "build", "validate-site", "browser", "cache"],
    attacks: REQUIRED_ATTACKS.map(id => ({ id, result: "rejected", evidence: "quality-report:test" })),
  }, null, 2));
  return {
    path: "docs/handoff/ingest-acceptance/.test-quality.json",
    sha256: createHash("sha256").update(readFileSync(reportPath)).digest("hex"),
  };
}
function receipt() {
  const report = qualityReport();
  const changed = changedFiles();
  if (!changed.length) changed.push("package.json");
  return {
    verdict: "pass",
    base_sha: execFileSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    criteria: core.map(id => ({ id, status: "pass", evidence: ["test evidence"] })),
    attacks: REQUIRED_ATTACKS.map(id => ({ id, result: "rejected", evidence: "quality-report:test" })),
    quality_report: report,
    files: changed.map(path => ({
      path,
      sha256: createHash("sha256").update(readFileSync(join(root, path))).digest("hex"),
    })),
  };
}
function cleanup() {
  rmSync(receiptPath, { force: true });
  rmSync(reportPath, { force: true });
}

test("adversarial receipt pass requires complete coverage, machine report, and matching hashes", () => {
  mkdirSync(dir, { recursive: true });
  try {
    writeFileSync(receiptPath, JSON.stringify(receipt()));
    assert.equal(verifyReceipt(receiptPath).verdict, "pass");
    const badHash = receipt();
    badHash.files[0].sha256 = "0".repeat(64);
    writeFileSync(receiptPath, JSON.stringify(badHash));
    assert.throws(() => verifyReceipt(receiptPath), /文件已变化/);
  } finally {
    cleanup();
  }
});

test("adversarial receipt rejects empty files, blank evidence, non-pass, and forged report", () => {
  mkdirSync(dir, { recursive: true });
  try {
    const empty = receipt();
    empty.files = [];
    writeFileSync(receiptPath, JSON.stringify(empty));
    assert.throws(() => verifyReceipt(receiptPath), /files 不得为空/);

    const blank = receipt();
    blank.criteria[0].evidence = ["   "];
    writeFileSync(receiptPath, JSON.stringify(blank));
    assert.throws(() => verifyReceipt(receiptPath), /缺少通过证据/);

    const failed = receipt();
    failed.verdict = "conditional";
    writeFileSync(receiptPath, JSON.stringify(failed));
    assert.throws(() => verifyReceipt(receiptPath), /未通过/);

    const forged = receipt();
    forged.quality_report.sha256 = "0".repeat(64);
    writeFileSync(receiptPath, JSON.stringify(forged));
    assert.throws(() => verifyReceipt(receiptPath), /报告哈希不匹配/);

    const mismatch = receipt();
    mismatch.attacks[0].evidence = "forged attack evidence";
    writeFileSync(receiptPath, JSON.stringify(mismatch));
    assert.throws(() => verifyReceipt(receiptPath), /攻击反例与机器质量报告不一致/);

    const noAttacks = receipt();
    noAttacks.attacks = [];
    writeFileSync(receiptPath, JSON.stringify(noAttacks));
    assert.throws(() => verifyReceipt(receiptPath), /attacks 不得为空/);

    const missingAttack = receipt();
    missingAttack.attacks = missingAttack.attacks.filter(item => item.id !== "traversal");
    writeFileSync(receiptPath, JSON.stringify(missingAttack));
    assert.throws(() => verifyReceipt(receiptPath), /攻击反例结果无效或缺少证据：traversal/);

    for (const result of ["vulnerable", "not_tested"]) {
      const failedAttack = receipt();
      failedAttack.attacks.find(item => item.id === "traversal").result = result;
      writeFileSync(receiptPath, JSON.stringify(failedAttack));
      assert.throws(() => verifyReceipt(receiptPath), /攻击反例结果无效或缺少证据：traversal/);
    }

    if (changedFiles().includes("data/model-coverage.json")) {
      const noCoverage = receipt();
      noCoverage.files = noCoverage.files.filter(item => item.path !== "data/model-coverage.json");
      writeFileSync(receiptPath, JSON.stringify(noCoverage));
      assert.throws(() => verifyReceipt(receiptPath), /回执未覆盖全部变更文件：data\/model-coverage\.json/);
    }
  } finally {
    cleanup();
  }
});

test("checkpoint refuses to advance without an adversarial receipt", () => {
  const checkpoint = join(root, "data", "generated", "ingest-checkpoint.json");
  const before = existsSync(checkpoint) ? readFileSync(checkpoint, "utf8") : null;
  const result = spawnSync(process.execPath, [
    ".claude/skills/ingest-releases/scripts/checkpoint.mjs", "commit", "--max-release-date", "2026-12-12",
  ], { cwd: root, encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /必须提供 --adversarial-receipt/);
  const after = existsSync(checkpoint) ? readFileSync(checkpoint, "utf8") : null;
  assert.equal(after, before);
});
