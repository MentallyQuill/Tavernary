import { expect, test } from "vitest";
import { risingScore, updateHistory } from "@/lib/catalog/rising";

const day = 86400000;

test("Rising rewards smaller breakouts, halves weekly and expires after 42 days", () => {
  const small = [
    [0, 1],
    [day, 4],
  ];
  const score = risingScore(small, day);
  expect(score).toBeCloseTo(3 / 9 ** 0.65);
  expect(score).toBeGreaterThan(
    risingScore(
      [
        [0, 46],
        [day, 50],
      ],
      day,
    ),
  );
  expect(risingScore(small, 8 * day)).toBeCloseTo(score / 2);
  expect(risingScore(small, 43 * day)).toBe(0);
  expect(risingScore([[0, 500]], day)).toBe(0);
  expect(
    risingScore(
      [
        [0, 500],
        [day, 499],
      ],
      day,
    ),
  ).toBe(0);
});

test("missing days spread gains, flat days preserve the last known baseline", () => {
  const observe = (stargazersCount: number) => [
    {
      sourceId: "github-1",
      repository: { owner: "owner", name: "repo" },
      community: { stargazersCount },
    },
  ];
  let history = updateHistory({}, observe(0), 0);
  for (const n of [1, 2, 3])
    history = updateHistory(history, observe(0), n * day);
  history = updateHistory(history, observe(2), 5 * day);
  const samples = history["github-1"].samples;
  expect(samples).toEqual([
    [0, 0],
    [3 * day, 0],
    [5 * day, 2],
  ]);
  expect(risingScore(samples, 5 * day)).toBeCloseTo(
    (1 + 2 ** (-1 / 7)) / 7 ** 0.65,
  );
  expect(updateHistory(history, [], 66 * day)).toEqual({});
});
