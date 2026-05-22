<script lang="ts" module>
	import type { BadgeVariant } from '$lib/components/ui/badge';
	import type { TodoPriority } from '$lib/schemas/todo';

	const PRIORITY_META: Record<TodoPriority, { label: string; variant: BadgeVariant }> = {
		alta: { label: 'Alta', variant: 'red' },
		media: { label: 'Média', variant: 'amber' },
		baixa: { label: 'Baixa', variant: 'secondary' }
	};
</script>

<script lang="ts">
	import { Badge } from '$lib/components/ui/badge';

	let { priority }: { priority: TodoPriority } = $props();
	const meta = $derived(PRIORITY_META[priority]);
</script>

<Badge variant={meta.variant}>{meta.label}</Badge>
