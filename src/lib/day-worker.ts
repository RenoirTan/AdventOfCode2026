/// <reference lib="webworker" />
const ctx = self as unknown as DedicatedWorkerGlobalScope;

export type DayPart = 1 | 2;
export type DayJob = { type: 'day-job'; day: number; part: DayPart; input: string };
export type DayProgress = {
  type: 'day-progress';
  day: number;
  part: DayPart;
  progress?: number;
  status?: string;
};
export type DayResult = { type: 'day-result'; day: number; part: DayPart; output: string };

import { d01p1, d01p2 } from '#lib/days/01.ts';
import { d02p1, d02p2 } from './days/02';
import { d03p1, d03p2 } from './days/03';
import { d04p1, d04p2 } from './days/04';
import { d05p1, d05p2 } from './days/05';
import { d06p1, d06p2 } from './days/06';
import { d07p1, d07p2 } from './days/07';
import { d08p1, d08p2 } from './days/08';
import { d09p1, d09p2 } from './days/09';
import type { Solver } from './types';

const funcs: Record<number, Solver[]> = {
  1: [d01p1, d01p2],
  2: [d02p1, d02p2],
  3: [d03p1, d03p2],
  4: [d04p1, d04p2],
  5: [d05p1, d05p2],
  6: [d06p1, d06p2],
  7: [d07p1, d07p2],
  8: [d08p1, d08p2],
  9: [d09p1, d09p2]
};

ctx.onmessage = ({ data }: MessageEvent<DayJob>) => {
  const func = funcs[data.day]?.[data.part - 1];
  if (!func) {
    ctx.postMessage({
      type: 'day-result',
      day: data.day,
      part: data.part,
      output: `${data.input.trim().split('\n').length} lines`
    } satisfies DayResult);
    return;
  }
  const gen = func(data.input);
  let step = gen.next();
  while (!step.done) {
    ctx.postMessage(step.value);
    step = gen.next();
  }
  ctx.postMessage(step.value);
};
