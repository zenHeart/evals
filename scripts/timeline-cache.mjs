import { createHash } from "node:crypto";

/** 时间轴数据使用稳定路径 + hash query；旧 HTML 可回退到稳定路径。 */
export function timelineDataReference(slim) {
  const hash = createHash("sha256").update(slim).digest("hex").slice(0, 10);
  return { hash, stable: "data.json", file: `data.json?v=${hash}`, hashedFile: `data.${hash}.json` };
}

export function stableTimelineDataPath(url) {
  return String(url).split("?")[0];
}
