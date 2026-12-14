import type { DayProgress, DayResult } from '#lib/day-worker.ts';
import { toLines } from '../utils';

type PasswordParams = {
  seed: string;
  // note that the start index starts from 1 not 0
  start: number;
  length: number;
};

function invTriangular(y: number): number {
  return (Math.sqrt(8 * y + 1) - 1) / 2;
}

function triangular(x: number): number {
  return (x * (x + 1)) / 2;
}

function findPassword(params: PasswordParams): string {
  // console.log(params);
  // range of working characters
  const wLower = params.start;
  const wUpper = wLower + params.length - 1;

  if (wUpper <= params.seed.length) {
    return params.seed.slice(wLower - 1, wUpper);
  }

  // range of required generated characters
  const gLower = Math.max(1, wLower - params.seed.length);
  const gUpper = wUpper - params.seed.length;

  const nLower = Math.ceil(invTriangular(gLower));
  const nUpper = Math.ceil(invTriangular(gUpper));

  const nextParams = {
    seed: params.seed,
    start: nLower,
    length: 2 * nUpper - nLower
  } satisfies PasswordParams;

  const snippet = findPassword(nextParams);
  let working = '';
  for (let i = 0; i <= nUpper - nLower; i++) {
    working += snippet
      .slice(i, 2 * i + nLower)
      .split('')
      .toReversed()
      .join('');
  }

  // console.log({ snippet, working, wLower, bLower, nLower, nUpper });
  if (wLower <= params.seed.length) {
    return (params.seed + working).slice(wLower - 1, wUpper);
  }
  // lowest index of the working
  const bLower = triangular(nLower) - nLower + params.seed.length + 1;
  return working.slice(wLower - bLower, wLower - bLower + params.length);
}

function parseParams(lines: string[]): PasswordParams {
  const params = {
    seed: '',
    start: 0,
    length: 0
  };
  for (const line of lines) {
    if (/^Seed: .+$/.test(line)) {
      params.seed = line.split(': ')[1];
    } else if (/^Password start: .+$/.test(line)) {
      params.start = +line.split(': ')[1];
    } else if (/^Password length: .+$/.test(line)) {
      params.length = +line.split(': ')[1];
    }
  }
  return params;
}

export function* d08p1(input: string): Generator<DayProgress, DayResult> {
  const params = parseParams(toLines(input, { trim: true, ignoreEmptyLines: true }));
  return {
    type: 'day-result',
    day: 8,
    part: 1,
    output: findPassword(params)
  };
}

export function* d08p2(input: string): Generator<DayProgress, DayResult> {
  const params = parseParams(toLines(input, { trim: true, ignoreEmptyLines: true }));
  params.start += 100000000000000;
  return {
    type: 'day-result',
    day: 8,
    part: 2,
    output: findPassword(params)
  };
}
