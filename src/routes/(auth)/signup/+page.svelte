<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Card from '$lib/components/ui/card';
	import { Alert, AlertDescription } from '$lib/components/ui/alert';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
	let loading = $state(false);

	const redirectTo = $derived(page.url.searchParams.get('redirectTo') ?? '');
</script>

<main class="flex min-h-screen items-center justify-center p-6">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Criar conta</Card.Title>
			<Card.Description>Informe seus dados para começar.</Card.Description>
		</Card.Header>
		<Card.Content>
			<form
				method="POST"
				use:enhance={() => {
					loading = true;
					return async ({ update }) => {
						await update();
						loading = false;
					};
				}}
				class="space-y-4"
			>
				<input type="hidden" name="redirectTo" value={redirectTo} />
				{#if form?.error}
					<Alert variant="destructive">
						<AlertDescription>{form.error}</AlertDescription>
					</Alert>
				{/if}
				<div class="space-y-2">
					<Label for="name">Nome</Label>
					<Input id="name" name="name" value={form?.name ?? ''} required disabled={loading} />
				</div>
				<div class="space-y-2">
					<Label for="email">Email</Label>
					<Input id="email" name="email" type="email" value={form?.email ?? ''} required disabled={loading} />
				</div>
				<div class="space-y-2">
					<Label for="password">Senha</Label>
					<Input id="password" name="password" type="password" minlength={8} required disabled={loading} />
				</div>
				<Button type="submit" class="w-full" disabled={loading}>
					{loading ? 'Criando...' : 'Criar conta'}
				</Button>
			</form>
		</Card.Content>
		<Card.Footer class="justify-center text-sm text-muted-foreground">
			Já tem conta?&nbsp;<a href="/login" class="underline">Entrar</a>
		</Card.Footer>
	</Card.Root>
</main>
