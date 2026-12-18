// Tuition documents from the backend store the banner under `image`.
// Older/local saved items may still use `bannerImage`, so read both.
export function getTuitionImage(
  tuition: { image?: unknown; bannerImage?: unknown } | null | undefined
): string {
  const value = tuition?.image ?? tuition?.bannerImage;
  return typeof value === "string" ? value.trim() : "";
}
