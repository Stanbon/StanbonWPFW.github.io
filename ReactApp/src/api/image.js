export function imageUrl(path) {
  if (!path) return "";
  if (/^(https?:|data:|\/)/i.test(path)) return path;
  return `/${path.replace(/^\.\//, "")}`;
}
