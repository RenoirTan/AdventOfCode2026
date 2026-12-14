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

function findCharacter(seed: string, index: number): string {
  if (1 <= index && index <= seed.length) {
    return seed[index - 1];
  }
  const genIndex = index - seed.length;
  const rep = Math.ceil(invTriangular(genIndex));
  const nextIndex = rep + triangular(rep) - genIndex;
  return findCharacter(seed, nextIndex);
}

function findPassword(params: PasswordParams): string {
  return Array.from({ length: params.length })
    .map((_, i) => findCharacter(params.seed, i + params.start))
    .join('');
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
