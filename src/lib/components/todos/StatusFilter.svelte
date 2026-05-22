<script lang="ts" module>
	import type { TodoStatus } from '$lib/schemas/todo';

	const TABS: { value: TodoStatus | 'todas'; label: string }[] = [
		{ value: 'todas', label: 'Todas' },
		{ value: 'pendente', label: 'Pendente' },
		{ value: 'em_progresso', label: 'Em progresso' },
		{ value: 'realizado', label: 'Realizado' }
	];
</script>

<script lang="ts">
	import { cn } from '$lib/utils';

	let { active }: { active: TodoStatus | undefined } = $props();

	const current = $derived(active ?? 'todas');
	const hrefFor = (value: TodoStatus | 'todas') => (value === 'todas' ? '/todos' : `/todos?status=${value}`);
</script>

<nav class="bg-muted inline-flex gap-1 rounded-lg p-1" aria-label="Filtrar por status">
	{#each TABS as tab (tab.value)}
		<a
			href={hrefFor(tab.value)}
			aria-current={current === tab.value ? 'page' : undefined}
			data-sveltekit-noscroll
			class={cn(
				'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
				current === tab.value
					? 'bg-background text-foreground shadow-sm'
					: 'text-muted-foreground hover:text-foreground'
			)}
		>
			{tab.label}
		</a>
	{/each}
</nav>
