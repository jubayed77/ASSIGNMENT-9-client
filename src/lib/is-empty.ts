export function isEmpty(data: unknown): boolean {
  if (data === null || data === undefined) return true;

  if (typeof data === "string") return data.trim().length === 0;

  if (Array.isArray(data)) return data.length === 0;

  if (typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const keys = Object.keys(obj);

    if (keys.length === 0) return true;

    const arrayKeys = keys.filter((k) => Array.isArray(obj[k]));
    if (arrayKeys.length > 0) {
      return arrayKeys.every((k) => (obj[k] as unknown[]).length === 0);
    }
  }

  return false;
}
