#!/usr/bin/env node
/** 无浏览器依赖的站点消费者 smoke：静态服务、时间轴数据、重定向与缺失页。 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const MIME = { ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".epub": "application/epub+zip" };
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  let file = join(DIST, pathname);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  // 用 relative 判定包含关系：startsWith(DIST + "/") 只在 POSIX 分隔符下成立，
  // 在 Windows 上 join 产出反斜杠，会把 dist 内的合法路径全部判成 404。
  const rel = relative(DIST, file);
  if (rel === "" || rel.startsWith("..") || isAbsolute(rel) || !existsSync(file)) { res.writeHead(404); res.end("not found"); return; }
  res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const get = async path => {
  const response = await fetch(base + path);
  return { status: response.status, text: await response.text() };
};
const assert = (condition, message) => { if (!condition) throw new Error(message); };
try {
  const index = await get("/releases/");
  assert(index.status === 200, "/releases/ 不是 200");
  const dataMatch = index.text.match(/data\.json\?v=([a-f0-9]+)/);
  assert(dataMatch, "/releases/ 缺少稳定数据引用");
  const data = await get(`/releases/data.json?v=${dataMatch[1]}`);
  assert(data.status === 200, "时间轴稳定数据不是 200");
  const timeline = JSON.parse(data.text);
  const gpt = timeline.releases.find(row => row.i === "gpt-6-3-astra");
  assert(gpt?.e.some(row => row.i === "terminalbench" && row.val === 67.3), "GPT-6.3 Terminal-Bench 67.3 未进入时间轴数据");
  const alpha = timeline.releases.find(row => row.i === "alphafold-kinome");
  assert(alpha?.e.length === 4 && alpha.e.every(row => !row.n.includes("pre-existing")), "AlphaFold 背景事实仍进入时间轴芯片");
  const psival = await get("/benchmarks/psival/");
  assert(psival.status === 200 && psival.text.includes('data-benchmark-top-state="ready"'), "PSIVal 榜首未就绪");
  assert(psival.text.includes("../../models/psival/#muse-wonder-full"), "PSIVal 榜首缺少模型深链");
  const redirect = await get("/models/gpt-6-2-astra-sol/");
  assert(redirect.status === 200 && redirect.text.includes("gpt-6-2-astra-and-sol"), "旧模型 URL 缺少重定向");
  const compat = await get("/releases/data.c5e132c0e6.json");
  assert(compat.status === 200, "旧 HTML 兼容资产不是 200");
  const missing = await get("/models/grok-4-20/");
  assert(missing.status === 404, "missing 模型页应返回 404");
  console.log("site smoke passed");
} finally {
  await new Promise(resolve => server.close(resolve));
}
