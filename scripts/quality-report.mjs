#!/usr/bin/env node
/** 生成 ingest 对抗回执引用的机器质量报告。 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = process.argv[2];
if (!out) {
  console.error("用法: node scripts/quality-report.mjs <report-path>");
  process.exit(1);
}
const full = resolve(ROOT, out);
if (!full.startsWith(ROOT + "/")) throw new Error("报告路径越界");
const gates = [
  ["tests", "npm", ["test"]],
  ["sync_skills", "npm", ["run", "sync:skills:check"]],
  ["skill_evals", "npm", ["run", "validate:skill:evals"]],
  ["validate_data", "npm", ["run", "validate:data"]],
  ["validate_content", "npm", ["run", "validate:content:quality"]],
  ["build", "npm", ["run", "build"]],
  ["validate_fair", "npm", ["run", "validate:fair"]],
];
const base = execFileSync("git", ["merge-base", "origin/main", "HEAD"], { cwd: ROOT, encoding: "utf8" }).trim();
const results = [];
let ok = true;
for (const [id, command, args] of gates) {
  const started = new Date().toISOString();
  try {
    const output = execFileSync(command, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    results.push({ id, ok: true, started, finished: new Date().toISOString(), output_tail: output.trim().split("\n").slice(-20).join("\n") });
  } catch (error) {
    ok = false;
    results.push({ id, ok: false, started, finished: new Date().toISOString(), output_tail: String(error.stdout || "").trim().split("\n").slice(-20).join("\n"), error: String(error.stderr || error.message).trim().split("\n").slice(-20).join("\n") });
  }
}
const report = {
  ok,
  base_sha: base,
  generated_at: new Date().toISOString(),
  gates: results,
  note: "浏览器与缓存攻击证据由独立 adversarial receipt 的 criteria/attacks 提供；本报告只证明确定性门禁。",
};
mkdirSync(dirname(full), { recursive: true });
writeFileSync(full, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ ok, report: out, sha256: createHash("sha256").update(readFileSync(full)).digest("hex") }, null, 2));
process.exit(ok ? 0 : 1);
