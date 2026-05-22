import Database from 'better-sqlite3';
import { env } from '$env/dynamic/private';

function createDb() {
	const databasePath = env.DATABASE_PATH ?? './auth.sqlite';
	const db = new Database(databasePath);
	db.pragma('journal_mode = WAL');
	db.pragma('busy_timeout = 5000');
	db.pragma('foreign_keys = ON');
	return db;
}

let instance: Database.Database | null = null;

// Lazy singleton: a conexão só é criada no primeiro uso em runtime,
// não no import — evita abrir o arquivo durante o build SSR.
// Compartilhada entre o better-auth e as queries da aplicação (ADR-004).
export const db: Database.Database = new Proxy({} as Database.Database, {
	get(_target, prop, receiver) {
		instance ??= createDb();
		return Reflect.get(instance, prop, receiver);
	}
});
