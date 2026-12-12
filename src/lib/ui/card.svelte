<script lang="ts" module>
  import type { Snippet } from 'svelte';

  export interface CardProps {
    data?: any[];
    href?: string;
    children: Snippet;
  }
</script>

<script lang="ts">
  let { href, children }: CardProps = $props();
  let tag = $derived(href ? 'a' : 'div');
</script>

<svelte:element this={tag} class="rounded-xl border p-3" {...href ? { href } : {}}>
  {@render children()}
</svelte:element>
