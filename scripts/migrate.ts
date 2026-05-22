// Migração standalone (Node puro, sem aliases do SvelteKit).
// Reconstrói a config mínima do Better Auth a partir de process.env,
// sem o plugin sveltekitCookies (que depende de $app/server).
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import Database from 'better-sqlite3';

const databasePath = process.env.DATABASE_PATH ?? './auth.sqlite';

const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

const auth = betterAuth({
	database: db,
	baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:5173',
	secret: process.env.BETTER_AUTH_SECRET,
	emailAndPassword: { enabled: true, minPasswordLength: 8 }
});

const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);

if (toBeCreated.length === 0 && toBeAdded.length === 0) {
	console.log('[migrate] schema já está atualizado, nada a fazer');
} else {
	await runMigrations();
	console.log('[migrate] schema aplicado com sucesso');
}

process.exit(0);
