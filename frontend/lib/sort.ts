import type { Entry } from "./types";

export const SORT_KEYS = ["my", "newest", "year", "title", "tmdb"] as const;
export type SortKey = (typeof SORT_KEYS)[number];
export const DEFAULT_SORT: SortKey = "my";

export const toSortKey = (value: string): SortKey =>
  (SORT_KEYS as readonly string[]).includes(value) ? (value as SortKey) : DEFAULT_SORT;

/**
 * Default order of the public list: the owner's rating, highest first; titles without a rating
 * come after the rated ones. Ties keep the backend order (newest first) — sort() is stable.
 */
export function byMyRatingDesc(a: Pick<Entry, "myRating">, b: Pick<Entry, "myRating">): number {
  return (b.myRating ?? -1) - (a.myRating ?? -1);
}

type Sortable = Pick<Entry, "myRating" | "createdAt" | "releaseYear" | "tmdbRating"> & { titleRank: number };

/**
 * Each entry's place in the alphabet, worked out on the server: browsers do not know the Belarusian one
 * (they put "ё" elsewhere), and the list must not change its order when the browser takes it over.
 */
export function titleRanks<T extends { id: number }>(entries: T[], titleOf: (e: T) => string, locale: string): Map<number, number> {
  const sorted = [...entries].sort((a, b) => titleOf(a).localeCompare(titleOf(b), locale));
  return new Map(sorted.map((e, rank) => [e.id, rank]));
}

/** A sorted copy. */
export function sortEntries<T extends Sortable>(entries: T[], sort: SortKey): T[] {
  const list = [...entries];
  switch (sort) {
    case "newest":
      // By time, not by text: ISO dates differ in fraction length and offset
      return list.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
    case "year":
      return list.sort((a, b) => (b.releaseYear ?? -1) - (a.releaseYear ?? -1));
    case "title":
      return list.sort((a, b) => a.titleRank - b.titleRank);
    case "tmdb":
      return list.sort((a, b) => (b.tmdbRating ?? -1) - (a.tmdbRating ?? -1));
    default:
      return list.sort(byMyRatingDesc);
  }
}
