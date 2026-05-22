import { randomUUID } from 'node:crypto';
import { getDb } from '$lib/server/db';
import type { Todo, TodoPriority, TodoStatus } from '$lib/schemas/todo';

// Repositório de tarefas. TODA função filtra por `userId` — base do isolamento
// por usuário (ADR-004). O `userId` vem sempre de locals.user.id, nunca de input.

const SELECT_COLS = 'id, userId, title, status, priority, createdAt, updatedAt';

export function listByUser(userId: string, status?: TodoStatus): Todo[] {
	const db = getDb();
	const rows = status
		? db
				.prepare(
					`SELECT ${SELECT_COLS} FROM todo WHERE userId = ? AND status = ? ORDER BY createdAt DESC`
				)
				.all(userId, status)
		: db
				.prepare(`SELECT ${SELECT_COLS} FROM todo WHERE userId = ? ORDER BY createdAt DESC`)
				.all(userId);
	return rows as Todo[];
}

export function create(input: { userId: string; title: string; priority: TodoPriority }): Todo {
	const now = Date.now();
	const todo: Todo = {
		id: randomUUID(),
		userId: input.userId,
		title: input.title,
		status: 'pendente',
		priority: input.priority,
		createdAt: now,
		updatedAt: now
	};
	getDb()
		.prepare(
			`INSERT INTO todo (id, userId, title, status, priority, createdAt, updatedAt)
			 VALUES (@id, @userId, @title, @status, @priority, @createdAt, @updatedAt)`
		)
		.run(todo);
	return todo;
}

export function update(input: {
	id: string;
	userId: string;
	title: string;
	priority: TodoPriority;
}): number {
	const res = getDb()
		.prepare(
			`UPDATE todo SET title = @title, priority = @priority, updatedAt = @updatedAt
			 WHERE id = @id AND userId = @userId`
		)
		.run({ ...input, updatedAt: Date.now() });
	return res.changes;
}

export function updateStatus(input: { id: string; userId: string; status: TodoStatus }): number {
	const res = getDb()
		.prepare(
			`UPDATE todo SET status = @status, updatedAt = @updatedAt
			 WHERE id = @id AND userId = @userId`
		)
		.run({ ...input, updatedAt: Date.now() });
	return res.changes;
}

export function remove(input: { id: string; userId: string }): number {
	const res = getDb()
		.prepare(`DELETE FROM todo WHERE id = ? AND userId = ?`)
		.run(input.id, input.userId);
	return res.changes;
}
