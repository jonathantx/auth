import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import { getRequestEvent } from '$app/server';
import Database from 'better-sqlite3';
import { env } from '$env/dynamic/private';

const databasePath = env.DATABASE_PATH ?? './auth.sqlite';

const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

export const auth = betterAuth({
	database: db,
	baseURL: env.BETTER_AUTH_URL ?? 'http://localhost:5173',
	secret: env.BETTER_AUTH_SECRET,
	emailAndPassword: {
		enabled: true,
		minPasswordLength: 8
	},
	plugins: [sveltekitCookies(getRequestEvent)]
});
