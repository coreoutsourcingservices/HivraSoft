/** Homepage cards do not use rich product descriptions. Keep IDs, variants and prices intact. */
export function compactHomeProducts<T>(value: T): T {
  if (Array.isArray(value)) return value.map(item => compactHomeProducts(item)) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) =>
    !["description", "shortDescription", "seoDescription"].includes(key)
  ).map(([key, item]) => [key, compactHomeProducts(item)])) as T;
}
