import { isAbsolute, relative, resolve } from "node:path";

export function isSafeArchivePath(root, archivePath) {
  if (typeof archivePath !== "string" || !archivePath.trim()) return false;
  const base = resolve(root, "models");
  const target = resolve(root, archivePath);
  // 用 relative 判定包含关系：startsWith(base + "/") 只在 POSIX 分隔符下成立，
  // 在 Windows 上 resolve 产出反斜杠，会把合法归档路径误判为越界。
  const rel = relative(base, target);
  return rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
}
