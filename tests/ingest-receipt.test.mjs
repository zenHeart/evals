import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { verifyReceipt } from "../.claude/skills/ingest-releases/scripts/verify-receipt.mjs";

const root = process.cwd();
const dir = join(root, "docs", "handoff", "ingest-acceptance");
const receiptPath = join(dir, ".test-receipt.json");
const checkpointOutputs = new Set(["data/generated/ingest-checkpoint.json", "data/model-coverage.json"]);

function git(args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim().split("\n").filter(Boolean);
}
function changedFiles() {
  return [...new Set([
    ...git(["diff", "--name-only", "origin/main"]),
    ...git(["diff", "--cached", "--name-only", "origin/main"]),
    ...git(["ls-files", "--others", "--exclude-standard"]),
  ])].filter(file => file !== "docs/handoff/ingest-acceptance/.test-receipt.json" && !checkpointOutputs.has(file));
}
function receipt() {
  const changed = changedFiles();
  if (!changed.length) changed.push("package.json");
  return {
    verdict: "pass",
    base_sha: execFileSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: root, encoding: "utf8" }).trim(),
    criteria: ["no_empty_clickable_pages", "source_integrity", "path_safety", "disabled_semantics"].map(id => ({
      id, status: "pass", evidence: ["test evidence"],
    })),
    attacks: [],
    files: changed.map(path => ({
      path,
      sha256: createHash("sha256").update(readFileSync(join(root, path))).digest("hex"),
    })),
  };
}

test("adversarial receipt pass requires complete coverage and matching hashes", () => {
  mkdirSync(dir, { recursive: true });
  writeFileSync(receiptPath, JSON.stringify(receipt()));
  try {
    assert.equal(verifyReceipt(receiptPath).verdict, "pass");
    const badHash = receipt();
    badHash.files[0].sha256 = "0".repeat(64);
    writeFileSync(receiptPath, JSON.stringify(badHash));
    assert.throws(() => verifyReceipt(receiptPath), /文件已变化/);
  } finally {
    rmSync(receiptPath, { force: true });
  }
});

test("adversarial receipt rejects empty files, blank evidence, and non-pass", () => {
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
  } finally {
    rmSync(receiptPath, { force: true });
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
