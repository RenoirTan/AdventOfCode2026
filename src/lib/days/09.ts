import type { DayProgress, DayResult } from '#lib/day-worker.ts';
import { toLines } from '../utils';

// NEWS
// o for obstructions
// v for neighboring connectable wires
type Neighbors = { o: number; v: number };
type Coordinates = { x: number; y: number };

const BASE_PRINT_TIMES: Record<string, number> = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13
};

function getNeighborsOf(board: string[], { x, y }: Coordinates): Neighbors {
  const height = board.length;
  const width = board[0].length;
  const n = y <= 0 ? null : board[y - 1][x];
  const s = y >= height - 1 ? null : board[y + 1][x];
  const w = x <= 0 ? null : board[y][x - 1];
  const e = x >= width - 1 ? null : board[y][x + 1];
  let o = 0;
  o |= 8 * Number(!n || n === '#' || n === '-' || n === 'L' || n === 'J');
  o |= 4 * Number(!e || e === '#' || e === '|' || e === 'L' || e === 'F');
  o |= 2 * Number(!w || w === '#' || w === '|' || w === 'J' || w === '7');
  o |= Number(!s || s === '#' || s === '-' || s === 'F' || s === '7');
  let v = 0;
  v |= 8 * Number(n === '|' || n === 'F' || n === '7');
  v |= 4 * Number(e === '-' || e === '7' || e === 'J');
  v |= 2 * Number(w === '-' || w === 'F' || w === 'L');
  v |= Number(s === '|' || s === 'L' || s === 'J');
  return { o, v };
}

function fixCell({ o, v }: Neighbors): string | null {
  switch (v) {
    case 9:
      return '|';
    case 6:
      return '-';
    case 5:
      return 'F';
    case 3:
      return '7';
    case 12:
      return 'L';
    case 10:
      return 'J';
  }
  switch (o) {
    case 6:
      return '|';
    case 9:
      return '-';
    case 10:
      return 'F';
    case 12:
      return '7';
    case 3:
      return 'L';
    case 5:
      return 'J';
  }
  return null;
}

function passBoard(board: string[]): boolean {
  let changed = false;
  const height = board.length;
  const width = board[0].length;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (board[y][x] !== '.') continue;
      const n = getNeighborsOf(board, { x, y });
      const c = fixCell(n);
      if (!!c) {
        board[y] = board[y].slice(0, x) + c + board[y].slice(x + 1, width);
        changed = true;
      }
    }
  }
  return changed;
}

function fixBoard(board: string[]): string[] {
  while (passBoard(board)) { }
  return board;
}

function boardToString(board: string[]): string {
  return board.join('\n');
}

function calculatePositionFactor({ x, y }: Coordinates): number {
  return 1 + x * 1000 + y;
}

function calculateCellTime(c: string, coords: Coordinates = { x: 0, y: 0 }): number {
  return (BASE_PRINT_TIMES[c] ?? 0) * calculatePositionFactor(coords);
}

function calculateTime(board: string[]): number {
  const height = board.length;
  const width = board[0].length;
  let total = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      total += calculateCellTime(board[y][x], { x, y });
    }
  }
  return total;
}

const _ALLOWED: string[][][] = (() => {
  const arr = [] as string[][][];
  for (let o = 0; o < 16; o++) {
    const oRow = [] as string[][];
    for (let v = 0; v < 16; v++) {
      const s = [] as string[];
      if (!(o & 0b1001) && !(v & 0b0110)) {
        s.push('|');
      }
      if (!(o & 0b0110) && !(v & 0b1001)) {
        s.push('-');
      }
      if (!(o & 0b0101) && !(v & 0b1010)) {
        s.push('F');
      }
      if (!(o & 0b0011) && !(v & 0b1100)) {
        s.push('7');
      }
      if (!(o & 0b1100) && !(v & 0b0011)) {
        s.push('L');
      }
      if (!(o & 0b1010) && !(v & 0b0101)) {
        s.push('J');
      }
      oRow.push(s);
    }
    arr.push(oRow);
  }
  return arr;
})();

function getCellPossibilities({ o, v }: Neighbors): Set<string> {
  return new Set(_ALLOWED[o][v]);
}

function getPossibilities(board: string[]): (Set<string> | null)[][] {
  const height = board.length;
  const width = board[0].length;
  const constraints = [] as (Set<string> | null)[][];
  for (let y = 0; y < height; y++) {
    const row = [] as (Set<string> | null)[];
    for (let x = 0; x < width; x++) {
      if (board[y][x] !== '.') {
        row.push(null);
        continue;
      }
      const neighbors = getNeighborsOf(board, { x, y });
      row.push(getCellPossibilities(neighbors));
    }
    constraints.push(row);
  }
  return constraints;
}

function calculatePossibilities(constraints: (Set<string> | null)[][]): number {
  const height = constraints.length;
  const width = constraints[0].length;
  let total = 1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const c = constraints[y][x];
      if (!c) continue;
      const n = c.size;
      console.log(n);
      total *= n;
    }
  }
  return total;
}

export function* d09p1(input: string): Generator<DayProgress, DayResult> {
  const board = toLines(input, { trim: true, ignoreEmptyLines: true });
  fixBoard(board);
  return {
    type: 'day-result',
    day: 9,
    part: 1,
    output: `${calculateTime(board)}\n${boardToString(board)}`
  };
}

export function* d09p2(input: string): Generator<DayProgress, DayResult> {
  const board = toLines(input, { trim: true, ignoreEmptyLines: true });
  fixBoard(board);
  const constraints = getPossibilities(board);
  return {
    type: 'day-result',
    day: 9,
    part: 2,
    output: `${calculatePossibilities(constraints)}`
  };
}
