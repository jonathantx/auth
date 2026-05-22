<script lang="ts">
	import { ListTodo } from '@lucide/svelte';
	import StatusFilter from '$lib/components/todos/StatusFilter.svelte';
	import TodoForm from '$lib/components/todos/TodoForm.svelte';
	import TodoItem from '$lib/components/todos/TodoItem.svelte';
	import { Alert, AlertDescription } from '$lib/components/ui/alert';
	import type { PageData, ActionData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const isFiltered = $derived(data.status !== undefined);
</script>

<div class="mx-auto max-w-3xl space-y-6">
	<header class="space-y-1">
		<h1 class="text-2xl font-semibold">Todo List</h1>
		<p class="text-muted-foreground text-sm">Organize suas tarefas por status e prioridade.</p>
	</header>

	{#if form?.error}
		<Alert variant="destructive">
			<AlertDescription>{form.error}</AlertDescription>
		</Alert>
	{/if}

	<TodoForm />

	<StatusFilter active={data.status} />

	{#if data.todos.length > 0}
		<ul class="space-y-2">
			{#each data.todos as todo (todo.id)}
				<li>
					<TodoItem {todo} />
				</li>
			{/each}
		</ul>
	{:else if isFiltered}
		<div class="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
			<ListTodo class="mx-auto mb-2 size-8 opacity-50" />
			<p class="text-sm">Nenhuma tarefa neste filtro.</p>
			<a href="/todos" class="text-foreground mt-1 inline-block text-sm underline">Limpar filtro</a>
		</div>
	{:else}
		<div class="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
			<ListTodo class="mx-auto mb-2 size-8 opacity-50" />
			<p class="text-sm font-medium">Nenhuma tarefa ainda</p>
			<p class="text-xs">Crie sua primeira tarefa no campo acima.</p>
		</div>
	{/if}
</div>
