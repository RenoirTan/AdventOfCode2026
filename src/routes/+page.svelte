<script lang="ts">
  import Card from '#lib/ui/card.svelte';
</script>

<h1 class="w-full text-center">Advent of Code 2026</h1>

<div
  class="grid w-full grid-cols-1 justify-center gap-4 p-4 sm:max-w-full sm:grid-cols-[repeat(auto-fit,16rem)]"
>
  {#each Array.from({ length: 12 }, (_, i) => i + 1) as day (day)}
    <Card href="./days/{String(day).padStart(2, '0')}">Day {day}</Card>
  {/each}
</div>
