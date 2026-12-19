import { describe, expect, it } from "vitest";
import { byMyRatingDesc, sortEntries, titleRanks, toSortKey } from "./sort";

describe("default list order", () => {
  it("puts the highest own rating first, unrated titles last, and keeps the order of ties", () => {
    const list = [
      { id: 1, myRating: null },
      { id: 2, myRating: 7 },
      { id: 3, myRating: 10 },
      { id: 4, myRating: null },
      { id: 5, myRating: 7 },
    ];
    expect([...list].sort(byMyRatingDesc).map((e) => e.id)).toEqual([3, 2, 5, 1, 4]);
  });

  it("sorts by the chosen key and falls back to the own rating for unknown keys", () => {
    const list = [
      { id: 1, title: "Suzume", titleRank: 2, myRating: 8, createdAt: "2026-10-02T21:41:00Z", releaseYear: 2022, tmdbRating: 8.0 },
      { id: 2, title: "Akira", titleRank: 0, myRating: 9, createdAt: "2026-10-01T00:00:00Z", releaseYear: 1988, tmdbRating: 8.1 },
      { id: 3, title: "Btooom!", titleRank: 1, myRating: 8, createdAt: "2026-10-01T15:44:00Z", releaseYear: 2012, tmdbRating: 7.2 },
    ];
    const ids = (sort: string) => sortEntries(list, toSortKey(sort)).map((e) => e.id);
    expect(ids("newest")).toEqual([1, 3, 2]);
    expect(ids("year")).toEqual([1, 3, 2]);
    expect(ids("title")).toEqual([2, 3, 1]);
    expect(ids("tmdb")).toEqual([2, 1, 3]);
    expect(ids("nonsense")).toEqual([2, 1, 3]);
  });

  it("orders newest first by time, whatever the spelling of the date", () => {
    const at = (id: number, createdAt: string) => ({ id, titleRank: 0, myRating: null, createdAt, releaseYear: null, tmdbRating: null });
    const ids = (list: ReturnType<typeof at>[]) => sortEntries(list, "newest").map((e) => e.id);
    // .123 is later than .12, though it sorts first as text
    expect(ids([at(2, "2026-11-18T10:00:00.12Z"), at(1, "2026-11-18T10:00:00.123Z")])).toEqual([1, 2]);
    // 12:00+03:00 is 09:00Z, earlier than 10:00Z
    expect(ids([at(1, "2026-11-18T12:00:00+03:00"), at(2, "2026-11-18T10:00:00Z")])).toEqual([2, 1]);
  });

  it("ranks titles by the Belarusian alphabet, where ё follows е", () => {
    const list = [{ id: 1, t: "Усё бліжэй" }, { id: 2, t: "Усемагутны ў цені" }, { id: 3, t: "Аватар" }];
    expect([...titleRanks(list, (e) => e.t, "be").keys()]).toEqual([3, 2, 1]);
  });
});
