/** Marker for user-submitted answers saved from the Unanswered Riddles list. */
export const MANUAL_FACTS_VERSION = "manual";

/** Exact matching only: never reorder words or merge unrelated riddles. */
export function riddleKey(riddle: string): string {
  return riddle.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ").replace(/[?!.]+$/, "").trim();
}

/** Only whole riddles belong in the Unanswered Riddles list, never single words or fragments. */
export function isWholeRiddle(riddle: string): boolean {
  const trimmed = riddle.normalize("NFKC").trim().replace(/\s+/g, " ");
  if (trimmed.length < 8 || trimmed.length > 1000) return false;
  const words = trimmed.split(" ").filter((word) => /[a-z0-9]/i.test(word));
  if (words.length >= 3) return true;
  return words.length === 2 && /[?+]/.test(trimmed);
}

export function cacheLifetime(riddle: string): number {
  return /\b(new|newest|latest|last|today|now|current|nerfed|update)\b/i.test(riddle) ? 2 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
}

/** A cache miss (or outage) is not a winning answer. */
export async function raceConfirmed<T>(saved: Promise<T | null>, fresh: Promise<T>): Promise<T> {
  return Promise.race([fresh, saved.then((answer) => answer ?? fresh, () => fresh)]);
}