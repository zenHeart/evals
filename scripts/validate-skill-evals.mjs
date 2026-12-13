#!/usr/bin/env node
/** 校验 ingest-releases 行为 eval 的结构与唯一 id。 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const skills = join(ROOT, ".claude", "skills");
const errors = [];
for (const name of readdirSync(skills)) {
  const file = join(skills, name, "evals", "evals.json");
  try {
    const data = JSON.parse(readFileSync(file, "utf8"));
    if (!Array.isArray(data.evals) || !data.evals.length) errors.push(`${name}: evals 不得为空`);
    const ids = new Set();
    for (const item of data.evals || []) {
      if (!Number.isInteger(item.id)) errors.push(`${name}: eval id 必须为整数`);
      if (ids.has(item.id)) errors.push(`${name}: eval id 重复 ${item.id}`);
      ids.add(item.id);
      for (const key of ["prompt", "expected_output"]) if (typeof item[key] !== "string" || !item[key].trim()) errors.push(`${name}#${item.id}: 缺少 ${key}`);
      if (!Array.isArray(item.assertions) || !item.assertions.length) errors.push(`${name}#${item.id}: assertions 不得为空`);
    }
  } catch (error) {
    if (error.code !== "ENOENT") errors.push(`${name}: ${error.message}`);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("skill evals structure ok");
