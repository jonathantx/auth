<script lang="ts">
	import { enhance } from '$app/forms';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<main class="flex min-h-screen items-center justify-center p-6">
	<Card.Root class="w-full max-w-md">
		<Card.Header>
			<Card.Title>Dashboard</Card.Title>
			<Card.Description>Você está autenticado.</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-1">
			<p class="text-sm"><span class="text-muted-foreground">Nome:</span> {data.user?.name}</p>
			<p class="text-sm"><span class="text-muted-foreground">Email:</span> {data.user?.email}</p>
		</Card.Content>
		<Card.Footer>
			<form method="POST" action="?/logout" use:enhance class="w-full">
				<Button type="submit" variant="outline" class="w-full">Sair</Button>
			</form>
		</Card.Footer>
	</Card.Root>
</main>
