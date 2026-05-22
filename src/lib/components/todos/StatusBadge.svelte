<script lang="ts" module>
	import type { BadgeVariant } from '$lib/components/ui/badge';
	import type { TodoStatus } from '$lib/schemas/todo';

	const STATUS_META: Record<TodoStatus, { label: string; variant: BadgeVariant }> = {
		pendente: { label: 'Pendente', variant: 'amber' },
		em_progresso: { label: 'Em progresso', variant: 'blue' },
		realizado: { label: 'Realizado', variant: 'green' }
	};
</script>

<script lang="ts">
	import { Badge } from '$lib/components/ui/badge';

	let { status }: { status: TodoStatus } = $props();
	const meta = $derived(STATUS_META[status]);
</script>

<Badge variant={meta.variant}>{meta.label}</Badge>
