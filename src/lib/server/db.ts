import Database from 'better-sqlite3';
import { env } from '$env/dynamic/private';

let instance: Database.Database | null = null;

// Lazy: a conexão só é aberta no primeiro uso em runtime, não no import —
// evita abrir o arquivo durante o build SSR. Retorna uma instância REAL de
// better-sqlite3 (não um Proxy): o better-auth detecta o adapter pelo tipo
// concreto da conexão, então um Proxy quebra a inicialização do adapter.
// Conexão compartilhada entre better-auth e as queries da aplicação (ADR-004).
export function getDb(): Database.Database {
	if (!instance) {
		const databasePath = env.DATABASE_PATH ?? './auth.sqlite';
		instance = new Database(databasePath);
		instance.pragma('journal_mode = WAL');
		instance.pragma('busy_timeout = 5000');
		instance.pragma('foreign_keys = ON');
	}
	return instance;
}
