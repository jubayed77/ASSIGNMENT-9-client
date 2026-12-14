export type SavedTuition = {
  id: string;
  title: string;
  subject: string;
  classLevel: string;
  mode: string;
  location: string;
  monthlyFee: number | null;
  mentorName: string;
  bannerImage: string;
  savedAt: string;
};

const STORAGE_KEY = "mentorlagbe:saved-tuitions";

function isBrowser() {
  return typeof window !== "undefined";
}

export function readSavedTuitions(): SavedTuition[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedTuition =>
        !!item &&
        typeof item === "object" &&
        typeof (item as SavedTuition).id === "string" &&
        (item as SavedTuition).id.length > 0
    );
  } catch {
    return [];
  }
}

export function writeSavedTuitions(items: SavedTuition[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function isTuitionSaved(id: string): boolean {
  return readSavedTuitions().some((item) => item.id === id);
}

export function toggleSavedTuition(item: SavedTuition): { saved: boolean } {
  const current = readSavedTuitions();
  const exists = current.some((entry) => entry.id === item.id);
  if (exists) {
    writeSavedTuitions(current.filter((entry) => entry.id !== item.id));
    return { saved: false };
  }
  writeSavedTuitions([item, ...current]);
  return { saved: true };
}

export function removeSavedTuition(id: string) {
  writeSavedTuitions(readSavedTuitions().filter((entry) => entry.id !== id));
}
