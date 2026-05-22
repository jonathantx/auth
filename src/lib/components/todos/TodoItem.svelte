<script lang="ts">
	import type { SubmitFunction } from '@sveltejs/kit';
	import { enhance as kitEnhance } from '$app/forms';
	import { Pencil, Trash2, Check, X } from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import StatusBadge from './StatusBadge.svelte';
	import PriorityBadge from './PriorityBadge.svelte';
	import { TODO_STATUSES, TODO_PRIORITIES, type Todo } from '$lib/schemas/todo';

	let { todo, enhance }: { todo: Todo; enhance?: SubmitFunction } = $props();

	let editing = $state(false);
	let busy = $state(false);

	const STATUS_LABELS: Record<string, string> = {
		pendente: 'Pendente',
		em_progresso: 'Em progresso',
		realizado: 'Realizado'
	};
	const PRIORITY_LABELS: Record<string, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

	// Wrapper de enhance: encadeia o callback opcional da página (optimistic UI)
	// e reseta o estado de busy/edição ao concluir.
	function wrap(after?: () => void): SubmitFunction {
		return (event) => {
			busy = true;
			const userResult = enhance?.(event);
			return async (opts) => {
				if (typeof userResult === 'function') {
					await userResult(opts);
				} else {
					await opts.update();
				}
				busy = false;
				after?.();
			};
		};
	}
</script>

<div class="bg-card flex items-center gap-3 rounded-lg border p-3" data-slot="todo-item">
	{#if editing}
		<form
			method="POST"
			action="?/update"
			class="flex flex-1 items-center gap-2"
			use:kitEnhance={wrap(() => (editing = false))}
		>
			<input type="hidden" name="id" value={todo.id} />
			<Input name="title" value={todo.title} required disabled={busy} class="flex-1" />
			<select
				name="priority"
				disabled={busy}
				class="border-input bg-background h-8 rounded-lg border px-2.5 text-sm outline-none"
			>
				{#each TODO_PRIORITIES as p (p)}
					<option value={p} selected={p === todo.priority}>{PRIORITY_LABELS[p]}</option>
				{/each}
			</select>
			<Button type="submit" size="icon" variant="ghost" disabled={busy} aria-label="Salvar">
				<Check class="size-4" />
			</Button>
			<Button
				type="button"
				size="icon"
				variant="ghost"
				onclick={() => (editing = false)}
				aria-label="Cancelar"
			>
				<X class="size-4" />
			</Button>
		</form>
	{:else}
		<span class="flex-1 truncate text-sm font-medium" class:line-through={todo.status === 'realizado'}>
			{todo.title}
		</span>

		<StatusBadge status={todo.status} />
		<PriorityBadge priority={todo.priority} />

		<form method="POST" action="?/updateStatus" use:kitEnhance={wrap()}>
			<input type="hidden" name="id" value={todo.id} />
			<select
				name="status"
				disabled={busy}
				onchange={(e) => e.currentTarget.form?.requestSubmit()}
				class="border-input bg-background h-8 rounded-lg border px-2 text-sm outline-none"
				aria-label="Alterar status"
			>
				{#each TODO_STATUSES as s (s)}
					<option value={s} selected={s === todo.status}>{STATUS_LABELS[s]}</option>
				{/each}
			</select>
		</form>

		<Button type="button" size="icon" variant="ghost" onclick={() => (editing = true)} aria-label="Editar">
			<Pencil class="size-4" />
		</Button>

		<form method="POST" action="?/delete" use:kitEnhance={wrap()}>
			<input type="hidden" name="id" value={todo.id} />
			<Button type="submit" size="icon" variant="destructive" disabled={busy} aria-label="Excluir">
				<Trash2 class="size-4" />
			</Button>
		</form>
	{/if}
</div>
