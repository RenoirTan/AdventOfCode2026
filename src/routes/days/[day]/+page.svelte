<script lang="ts" module>
</script>

<script lang="ts">
	let { params } = $props();

	let input: string = $state('');
	let output: string = $state('');
</script>

<h1>Advent of Code 2026: Day {+params.day}</h1>

<div class="grid w-full grid-cols-1 gap-5 sm:min-h-0 sm:flex-1 sm:auto-rows-fr sm:grid-cols-2">
	<div class="flex w-full flex-col items-center gap-y-2">
		<label for="input" class="w-full text-left">Enter input here:</label>
		<textarea
			id="input"
			class="w-full bg-white sm:min-h-0 sm:flex-1 dark:bg-black"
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
		<div
			class="inline-flex overflow-clip rounded-lg border border-slate-500 *:border-e *:border-slate-500 *:bg-slate-200 *:p-2 *:last:border-0 *:hover:bg-slate-300 *:dark:bg-slate-800 *:hover:dark:bg-slate-700"
		>
			<button type="button">Part 1</button>
			<button type="button">Part 2</button>
			<button type="button">All</button>
		</div>
	</div>

	<div class="flex w-full flex-col items-center gap-y-2">
		<label for="output" class="w-full text-center">Output</label>
		<textarea
			id="output"
			disabled
			rows="10"
			class="w-full bg-white sm:min-h-0 sm:flex-1 dark:bg-black"
			bind:value={output}></textarea>
	</div>
</div>
