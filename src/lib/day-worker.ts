/// <reference lib="webworker" />
const ctx = self as unknown as DedicatedWorkerGlobalScope;

export type DayPart = 1 | 2;
export type DayJob = { type: 'day-job', day: number; part: DayPart; input: string };
export type DayProgress = { type: 'day-progress', day: number; part: DayPart; progress?: number; status?: string };
export type DayResult = { type: 'day-result', day: number; part: DayPart; output: string };

import { d01p1, d01p2 } from '#lib/days/01.ts';

const funcs: Record<number, ((input: string) => Generator<DayProgress, DayResult>)[]> = {
  1: [d01p1, d01p2],
}

ctx.onmessage = ({ data }: MessageEvent<DayJob>) => {
  const func = funcs[data.day]?.[data.part - 1];
  if (!func) {
    ctx.postMessage(
      { type: 'day-result', day: data.day, part: data.part, output: `${data.input.trim().split('\n').length} lines` } satisfies DayResult
    );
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
