<script lang="ts">
	import type { SubmitFunction } from '@sveltejs/kit';
	import { enhance as kitEnhance } from '$app/forms';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { TODO_PRIORITIES } from '$lib/schemas/todo';

	let { enhance }: { enhance?: SubmitFunction } = $props();

	let submitting = $state(false);

	const PRIORITY_LABELS: Record<string, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };
</script>

<form
	method="POST"
	action="?/create"
	class="flex flex-wrap items-center gap-2"
	use:kitEnhance={(event) => {
		submitting = true;
		const userResult = enhance?.(event);
		return async (opts) => {
			if (typeof userResult === 'function') {
				await userResult(opts);
			} else {
				await opts.update();
			}
			event.formElement.reset();
			submitting = false;
		};
	}}
>
	<Input name="title" placeholder="Nova tarefa..." required disabled={submitting} class="flex-1" />
	<select
		name="priority"
		disabled={submitting}
		class="border-input bg-background h-8 rounded-lg border px-2.5 text-sm outline-none"
	>
		{#each TODO_PRIORITIES as p (p)}
			<option value={p}>{PRIORITY_LABELS[p]}</option>
		{/each}
	</select>
	<Button type="submit" disabled={submitting}>
		{submitting ? 'Adicionando...' : 'Adicionar'}
	</Button>
</form>
