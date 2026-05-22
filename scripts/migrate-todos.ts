// Migração da tabela custom `todo` (ADR-003).
// SQL idempotente, rodado APÓS a migração do better-auth no comando `migrate`.
// Node puro (sem aliases do SvelteKit), mesmo padrão de scripts/migrate.ts.
import Database from 'better-sqlite3';
import { existsSync, readFileSync } from 'node:fs';

function loadLocalEnv() {
	if (!existsSync('.env')) return;

	const env = readFileSync('.env', 'utf8');

	for (const line of env.split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;

		const separator = trimmed.indexOf('=');
		if (separator === -1) continue;

		const key = trimmed.slice(0, separator).trim();
		const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, '');

		process.env[key] ??= value;
	}
}

loadLocalEnv();

const databasePath = process.env.DATABASE_PATH ?? './auth.sqlite';

const db = new Database(databasePath);
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');
db.pragma('foreign_keys = ON');

db.exec(`
	CREATE TABLE IF NOT EXISTS todo (
		id        TEXT PRIMARY KEY,
		userId    TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
		title     TEXT NOT NULL,
		status    TEXT NOT NULL DEFAULT 'pendente'
		          CHECK (status IN ('pendente','em_progresso','realizado')),
		priority  TEXT NOT NULL DEFAULT 'media'
		          CHECK (priority IN ('alta','media','baixa')),
		createdAt INTEGER NOT NULL,
		updatedAt INTEGER NOT NULL
	);
	CREATE INDEX IF NOT EXISTS idx_todo_user_status ON todo(userId, status);
`);

console.log('[migrate-todos] tabela todo aplicada com sucesso');

process.exit(0);
