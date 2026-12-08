/// <reference lib="webworker" />
const ctx = self as unknown as DedicatedWorkerGlobalScope;

export type DayPart = 1 | 2;
export type DayJob = { type: 'day-job', day: number; part: DayPart; input: string };
export type DayProgress = { type: 'day-progress', day: number; part: DayPart; progress?: number; status?: string };
export type DayResult = { type: 'day-result', day: number; part: DayPart; output: string };

ctx.onmessage = ({ data }: MessageEvent<DayJob>) => {
  // Replace with the real solution for the day/part.
  ctx.postMessage(
    { type: 'day-result', day: data.day, part: data.part, output: `${data.input.trim().split('\n').length} lines` } satisfies DayResult
  );
};
