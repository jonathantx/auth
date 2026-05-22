<script lang="ts">
	import { Button } from '$lib/components/ui/button';
</script>

<main class="flex min-h-screen flex-col items-center justify-center gap-8 p-6">
	<div class="space-y-2 text-center">
		<h1 class="text-3xl font-bold tracking-tight">Auth SvelteKit</h1>
		<p class="text-muted-foreground">
			Cadastro, login e dashboard com Better Auth + SQLite.
		</p>
	</div>
	<div class="flex gap-3">
		<Button href="/login">Entrar</Button>
		<Button href="/signup" variant="outline">Criar conta</Button>
	</div>
</main>
