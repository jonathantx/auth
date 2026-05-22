import { randomUUID } from 'node:crypto';
import { db } from '$lib/server/db';
import type { Todo, TodoPriority, TodoStatus } from '$lib/schemas/todo';

// Repositório de tarefas. TODA função filtra por `userId` — base do isolamento
// por usuário (ADR-004). O `userId` vem sempre de locals.user.id, nunca de input.

const listAllStmt = db.prepare<[string]>(
	`SELECT id, userId, title, status, priority, createdAt, updatedAt
	 FROM todo WHERE userId = ?
	 ORDER BY createdAt DESC`
);

const listByStatusStmt = db.prepare<[string, string]>(
	`SELECT id, userId, title, status, priority, createdAt, updatedAt
	 FROM todo WHERE userId = ? AND status = ?
	 ORDER BY createdAt DESC`
);

const insertStmt = db.prepare(
	`INSERT INTO todo (id, userId, title, status, priority, createdAt, updatedAt)
	 VALUES (@id, @userId, @title, @status, @priority, @createdAt, @updatedAt)`
);

const updateStmt = db.prepare(
	`UPDATE todo SET title = @title, priority = @priority, updatedAt = @updatedAt
	 WHERE id = @id AND userId = @userId`
);

const updateStatusStmt = db.prepare(
	`UPDATE todo SET status = @status, updatedAt = @updatedAt
	 WHERE id = @id AND userId = @userId`
);

const deleteStmt = db.prepare<[string, string]>(`DELETE FROM todo WHERE id = ? AND userId = ?`);

export function listByUser(userId: string, status?: TodoStatus): Todo[] {
	const rows = status
		? listByStatusStmt.all(userId, status)
		: listAllStmt.all(userId);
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
	insertStmt.run(todo);
	return todo;
}

export function update(input: {
	id: string;
	userId: string;
	title: string;
	priority: TodoPriority;
}): number {
	const res = updateStmt.run({ ...input, updatedAt: Date.now() });
	return res.changes;
}

export function updateStatus(input: { id: string; userId: string; status: TodoStatus }): number {
	const res = updateStatusStmt.run({ ...input, updatedAt: Date.now() });
	return res.changes;
}

export function remove(input: { id: string; userId: string }): number {
	const res = deleteStmt.run(input.id, input.userId);
	return res.changes;
}
