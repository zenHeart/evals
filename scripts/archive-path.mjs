import { resolve } from "node:path";

export function isSafeArchivePath(root, archivePath) {
  if (typeof archivePath !== "string" || !archivePath.trim()) return false;
  const base = resolve(root, "models");
  const target = resolve(root, archivePath);
  return target.startsWith(base + "/");
}
