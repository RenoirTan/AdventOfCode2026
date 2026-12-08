import type { DayProgress, DayResult } from "#lib/day-worker.ts";
import { isBreakpoint, toLines } from "../utils";

const mapping = { r: 0, o: 1, y: 2, g: 3, b: 4, v: 5 };

export function* d02p1(input: string): Generator<DayProgress, DayResult> {
  const parsed = toLines(input, { trim: true, ignoreEmptyLines: true })[0]
    .split('')
    .map(c => (mapping as Record<string, number>)[c] ?? -1)
    .filter(w => w !== -1);

  let distance = 0;
  let current = 0;
  for (let i = 0; i < parsed.length; i++) {
    const next = parsed[i];
    if (isBreakpoint(i, parsed.length, 100)) {
      yield {
        type: 'day-progress',
        day: 2,
        part: 1,
        progress: i / parsed.length * 100
      };
    }
    let delta = (next - current + 6) % 6;
    if (delta === 0) delta = 6;
    distance += delta;
    current = next;
  }

  return {
    type: 'day-result',
    day: 2,
    part: 1,
    output: `${distance}`,
  };
}

export function* d02p2(input: string): Generator<DayProgress, DayResult> {
  const parsed = toLines(input, { trim: true, ignoreEmptyLines: true })[0]
    .split('')
    .map(c => (mapping as Record<string, number>)[c] ?? -1)
    .filter(w => w !== -1)
    .map(w => w === 0 ? 6 : w);

  const count: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (let i = 0; i < parsed.length; i++) {
    if (isBreakpoint(i, parsed.length, 100)) {
      yield {
        type: 'day-progress',
        day: 2,
        part: 2,
        progress: i / parsed.length * 100
      };
    }
    const w = parsed[i];
    count[w]++;
  }

  let distance = 0;
  let previous = 6;
  let current = 6;
  while (current >= 1) {
    let c = count[current];
    if (count[current] >= 1 && previous !== current) {
      distance += 6 + current - previous;
      previous = current;
      c--; // avoid double counting when switching to new waypoint
    }
    distance += c * 6;
    current -= 1;
  }

  return {
    type: 'day-result',
    day: 2,
    part: 2,
    output: `${distance}`,
  };
}
