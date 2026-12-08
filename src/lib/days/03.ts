import type { DayProgress, DayResult } from "#lib/day-worker.ts";
import { isBreakpoint, toLines } from "../utils";

/**
 * An exercise in P&C
 *
 * @param h Height of the forest
 * @param w Width of the forest
 * @returns Maximum possible number of squares that can be formed by the forest.
 */
function getMaxSquares(h: number, w: number): number {
  const a = Math.min(h, w);
  const b = Math.max(h, w);
  let total = 0;
  for (let i = 1; i < a; i++) {
    total += i * (a + b - 2 * i - 1);
  }
  return total;
}

/**
 * 
 * @param map Array of strings representing a map of trees. '#' for tree and '.' for empty space.
 * @returns An array of arrays representing the location of trees in each row.
 */
function getTreeLocations(map: string[]): number[][] {
  return map.map(
    (row) => row.split('')
      .map((c, x) => c === '#' ? x : -1)
      .filter(x => x !== -1)
  );
}

export function* d03p1(input: string): Generator<DayProgress, DayResult> {
  const parsed = toLines(input, { trim: true, ignoreEmptyLines: true });
  const h = parsed.length;
  const w = parsed[0].length;
  const cells = h * w;
  const locations = getTreeLocations(parsed);

  let total = 0;
  for (let y = 0; y < h; y++) {
    const row = locations[y];
    for (let i = 0; i < row.length; i++) {
      const x = row[i];
      const index = h * y + x;
      if (isBreakpoint(index, cells, Math.min(100, cells))) {
        yield {
          type: 'day-progress',
          day: 3,
          part: 1,
          progress: index / cells * 100,
        };
      }
      for (const nx of row.slice(i + 1)) {
        const d = nx - x;
        const ny = y + d;
        if (ny >= h) break;
        const nrow = locations[ny];
        if (nrow.includes(x) && nrow.includes(nx)) total++;
      }
    }
  }

  return {
    type: 'day-result',
    day: 3,
    part: 1,
    output: `${total}`,
  };
}

export function* d03p2(input: string): Generator<DayProgress, DayResult> {
  const parsed = toLines(input, { trim: true, ignoreEmptyLines: true });
  const h = parsed.length;
  const w = parsed[0].length;
  const cells = h * w;
  const locations = getTreeLocations(parsed);

  let total = 0;
  for (let y = 0; y < h; y++) {
    const row = locations[y];
    for (const x of row) {
      // look down and right for next corner
      const index = h * y + x;
      if (isBreakpoint(index, cells, Math.min(100, cells))) {
        yield {
          type: 'day-progress',
          day: 3,
          part: 2,
          progress: index / cells * 100,
        };
      }
      // last row cannot have candidate corner
      for (let ny = y; ny < h - 1; ny++) {
        const lx = h - ny; // length of the row of the triangle
        // x < nx and not x <= nx because the latter condition
        // will double count "straight" squares
        const triangleRow = locations[ny].filter(nx => x < nx && nx < x + lx);
        for (const nx of triangleRow) {
          // console.log(`(${x}, ${y}) - (${nx}, ${ny})`);
          if (x === nx && y === ny) continue;
          const dy = ny - y;
          const dx = nx - x;
          if (
            locations[ny + dx].includes(nx - dy)
            && locations[y + dx].includes(x - dy)
          ) {
            total++;
          }
        }
      }
    }
  }

  return {
    type: 'day-result',
    day: 3,
    part: 2,
    output: `${total}`,
  };
}
