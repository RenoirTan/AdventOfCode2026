<script lang="ts" module>
  export interface ProgressBarProps {
    progress?: number;
    color?: string;
    background?: string;
    thickness?: number;
  }
</script>

<script lang="ts">
  let {
    progress = $bindable(0),
    color = 'bg-blue-500',
    background = 'bg-slate-200 dark:bg-slate-800',
    thickness = 10
  }: ProgressBarProps = $props();
</script>

<div class="flex w-full overflow-hidden rounded-full {background}" style="height: {thickness}px">
  <div class="h-full rounded-full {color}" style="width: {progress}%"></div>
</div>
