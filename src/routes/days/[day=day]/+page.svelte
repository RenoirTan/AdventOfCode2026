<script lang="ts" module>
  const WRAP_DAYS = [3, 9];
  const INPUT_NOTES: Record<number, string> = {
    6: 'for part 2: set custom anchors and targets using the syntax @<id0>:<x0,y0>;<id1>:<x1,y1>;...#<target>\n\nfor testing: @1:11,20;2:10,22;3:12,20#7\nfor actual: @1:47,30;2:29,59;3:56,35#2026'
  };
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import ProgressBar from '#lib/ui/progress-bar.svelte';
  import type { DayJob, DayProgress, DayResult } from '#lib/day-worker.ts';
  import DayWorker from '#lib/day-worker.ts?worker';

  let { params } = $props();

  let input: string = $state('');
  let output: Record<1 | 2, string> = $state({ 1: '', 2: '' });
  let progress: Record<1 | 2, number> = $state({ 1: 0, 2: 0 });
  let pending = $state({ 1: false, 2: false });
  let workers = new Map<1 | 2, Worker>();

  $effect(() => {
    input;
    progress[1] = 0;
    progress[2] = 0;
  });

  function spawn(part: 1 | 2) {
    const w = new DayWorker();

    w.onmessage = (e: MessageEvent<DayProgress | DayResult>) => {
      if (e.data.type === 'day-progress') {
        progress[e.data.part] = e.data.progress ?? 0;
        return;
      }
      if (e.data.type !== 'day-result') return;
      output[e.data.part] = e.data.output;
      progress[e.data.part] = 100;
      pending[e.data.part] = false;
      w.terminate();
      workers.delete(e.data.part);
    };

    w.onerror = (e) => {
      output[part] = `Error: ${e.message}`;
      pending[part] = false;
      w.terminate();
      workers.delete(part);
    };

    workers.set(part, w);
    return w;
  }

  function run(part: 1 | 2 | 'all') {
    for (const p of part === 'all' ? ([1, 2] as const) : ([part] as const)) {
      if (pending[p]) continue;
      pending[p] = true;
      progress[p] = 0;
      spawn(p).postMessage({ type: 'day-job', day: +params.day, part: p, input } satisfies DayJob);
    }
  }

  function cancel() {
    for (const w of workers.values()) w.terminate();
    workers.clear();
    pending[1] = false;
    pending[2] = false;
    progress[1] = 0;
    progress[2] = 0;
  }

  onMount(() => () => cancel());
</script>

<h1>Advent of Code 2026: Day {+params.day}</h1>

<div class="grid w-full grid-cols-1 gap-5 sm:min-h-0 sm:flex-1 sm:auto-rows-fr sm:grid-cols-2">
  <div class="flex w-full flex-col items-center gap-y-2">
    <div class="flex w-full items-center gap-2">
      <label for="input" class="w-full text-left">Enter input here:</label>
      {#if INPUT_NOTES[+params.day]}
        <button
          type="button"
          class="font-bold text-red-600 dark:text-red-400"
          aria-label="Input note for day {+params.day}"
          onclick={() => alert(INPUT_NOTES[+params.day])}
        >
          (i)
        </button>
      {/if}
    </div>
    <textarea
      id="input"
      class="w-full overflow-scroll bg-white sm:min-h-0 sm:flex-1 dark:bg-black {WRAP_DAYS.includes(
        +params.day
      )
        ? 'wrap-normal whitespace-pre'
        : ''}"
      rows="10"
      bind:value={input}></textarea>
    <input
      type="file"
      id="input-file"
      onchange={async (e) => {
        const file = e.currentTarget.files?.[0];
        if (file) input = await file.text();
      }}
    />
    <div class="flex w-full flex-col gap-1">
      <div class="flex w-full items-center gap-2">
        <span class="shrink-0 text-sm">Part 1</span>
        <ProgressBar progress={progress[1]} />
      </div>
      <div class="flex w-full items-center gap-2">
        <span class="shrink-0 text-sm">Part 2</span>
        <ProgressBar progress={progress[2]} />
      </div>
    </div>
    <div
      class="inline-flex overflow-clip rounded-lg border border-slate-500 *:border-e *:border-slate-500 *:bg-slate-200 *:p-2 *:last:border-0 *:hover:bg-slate-300 *:dark:bg-slate-800 *:hover:dark:bg-slate-700"
    >
      <a href="../..">Home</a>
      <button type="button" disabled={pending[1]} onclick={() => run(1)}> Part 1 </button>
      <button type="button" disabled={pending[2]} onclick={() => run(2)}> Part 2 </button>
      <button type="button" disabled={pending[1] || pending[2]} onclick={() => run('all')}>
        All
      </button>
      <button type="button" disabled={!pending[1] && !pending[2]} onclick={cancel}>Cancel</button>
    </div>
  </div>

  <div class="flex w-full flex-col items-center gap-y-2">
    <label for="output-1" class="w-full text-center">Part 1</label>
    <textarea
      id="output-1"
      disabled
      rows="10"
      class="w-full bg-white sm:min-h-0 sm:flex-1 dark:bg-black {WRAP_DAYS.includes(+params.day)
        ? 'wrap-normal whitespace-pre'
        : ''}"
      bind:value={output[1]}></textarea>
    <label for="output-2" class="w-full text-center">Part 2</label>
    <textarea
      id="output-2"
      disabled
      rows="10"
      class="w-full bg-white sm:min-h-0 sm:flex-1 dark:bg-black {WRAP_DAYS.includes(+params.day)
        ? 'wrap-normal whitespace-pre'
        : ''}"
      bind:value={output[2]}></textarea>
  </div>
</div>
