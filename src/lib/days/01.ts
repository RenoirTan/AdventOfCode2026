import type { DayProgress, DayResult } from "#lib/day-worker.ts";
import { toLines, isBreakpoint } from "../utils";

function* sortIds(input: string, part: 1 | 2): Generator<DayProgress, number[]> {
  const parsed = toLines(input, { trim: true, ignoreEmptyLines: true })
    .map(s => +s);
  const amounts = new Map<number, number>();
  for (let i = 0; i < parsed.length; i++) {
    const n = parsed[i];
    amounts.set(n, (amounts.get(n) ?? 0) + 1);
    if (isBreakpoint(i, parsed.length, 100)) {
      yield {
        type: 'day-progress',
        day: 1,
        part,
        progress: i / parsed.length * 100,
      };
    }
  }
  // sort by descending counts
  return [...amounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([k, _]) => k);
}

export function* d01p1(input: string): Generator<DayProgress, DayResult> {
  const sorted = yield* sortIds(input, 1);
  const result = sorted.slice(0, 3)
    .reduce((a, b) => a * b);
  return {
    type: 'day-result',
    day: 1,
    part: 1,
    output: `${result}`,
  };
}

export function* d01p2(input: string): Generator<DayProgress, DayResult> {
  const sorted = yield* sortIds(input, 2);
  const result = sorted.reverse().slice(0, 3)
    .reduce((a, b) => a * b);
  return {
    type: 'day-result',
    day: 1,
    part: 2,
    output: `${result}`,
  };
}
