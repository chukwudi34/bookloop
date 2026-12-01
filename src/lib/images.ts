import { ASSETS } from "./assets";

export const FALLBACK_AVATAR = ASSETS.profiles.placeholder;
export const FALLBACK_BOOK_COVER = ASSETS.books.placeholder;

function firstUsable(
  candidates: (string | null | undefined)[],
  fallback: string
): string {
  for (const candidate of candidates) {
    const value = (candidate ?? "").trim();
    if (value.length > 0) return value;
  }
  return fallback;
}

/** First non-empty avatar URL, or the neutral placeholder. */
export function avatarUrl(...candidates: (string | null | undefined)[]): string {
  return firstUsable(candidates, FALLBACK_AVATAR);
}

/** First non-empty book cover URL, or the neutral placeholder. */
export function coverUrl(...candidates: (string | null | undefined)[]): string {
  return firstUsable(candidates, FALLBACK_BOOK_COVER);
}
