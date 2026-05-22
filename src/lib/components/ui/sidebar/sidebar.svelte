<script lang="ts" module>
	import { cn, type WithElementRef } from '$lib/utils.js';
	import type { HTMLAttributes } from 'svelte/elements';

	export type SidebarProps = WithElementRef<HTMLAttributes<HTMLElement>>;
</script>

<script lang="ts">
	let { class: className, ref = $bindable(null), children, ...restProps }: SidebarProps = $props();
</script>

<aside
	bind:this={ref}
	data-slot="sidebar"
	class={cn(
		'bg-card text-card-foreground flex h-screen w-64 shrink-0 flex-col gap-2 border-r p-3',
		className
	)}
	{...restProps}
>
	{@render children?.()}
</aside>
