import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import Database from 'better-sqlite3';
import { env } from '$env/dynamic/private';

function createAuth() {
	const databasePath = env.DATABASE_PATH ?? './auth.sqlite';
	const db = new Database(databasePath);
	db.pragma('journal_mode = WAL');
	db.pragma('busy_timeout = 5000');

	return betterAuth({
		database: db,
		baseURL: env.BETTER_AUTH_URL ?? 'http://localhost:5173',
		secret: env.BETTER_AUTH_SECRET,
		emailAndPassword: {
			enabled: true,
			minPasswordLength: 8
		},
		plugins: [sveltekitCookies(getRequestEvent)]
	});
}

type Auth = ReturnType<typeof createAuth>;

let instance: Auth | null = null;

// Lazy singleton: a instância só é criada no primeiro uso em runtime,
// não no import — evita instanciar (e exigir o secret) durante o build SSR.
export const auth: Auth = new Proxy({} as Auth, {
	get(_target, prop, receiver) {
		instance ??= createAuth();
		return Reflect.get(instance, prop, receiver);
	}
});
