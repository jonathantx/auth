<script lang="ts">
	import { page } from '$app/state';
	import { Sidebar } from '$lib/components/ui/sidebar';
	import { cn } from '$lib/utils';
	import { LayoutDashboard, ListTodo } from '@lucide/svelte';
	import type { LayoutData } from './$types';

	let { data, children }: { data: LayoutData; children: import('svelte').Snippet } = $props();

	const nav = [
		{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
		{ href: '/todos', label: 'Todo List', icon: ListTodo }
	];

	const isActive = (href: string) => page.url.pathname === href;
</script>

<div class="flex min-h-screen">
	<Sidebar>
		<div class="px-2 py-3 text-lg font-semibold">Meu Sistema</div>

		<nav class="flex flex-1 flex-col gap-1">
			{#each nav as item (item.href)}
				<a
					href={item.href}
					aria-current={isActive(item.href) ? 'page' : undefined}
					class={cn(
						'flex items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium transition-colors',
						isActive(item.href)
							? 'bg-muted text-foreground'
							: 'text-muted-foreground hover:bg-muted hover:text-foreground'
					)}
				>
					<item.icon class="size-4" />
					{item.label}
				</a>
			{/each}
		</nav>

		{#if data.user}
			<div class="border-t pt-3">
				<p class="truncate text-sm font-medium">{data.user.name}</p>
				<p class="text-muted-foreground truncate text-xs">{data.user.email}</p>
			</div>
		{/if}
	</Sidebar>

	<main class="flex-1 overflow-y-auto p-6">
		{@render children()}
	</main>
</div>
