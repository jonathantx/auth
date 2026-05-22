import { z } from 'zod';

export const TODO_STATUSES = ['pendente', 'em_progresso', 'realizado'] as const;
export const TODO_PRIORITIES = ['alta', 'media', 'baixa'] as const;

export const todoStatusSchema = z.enum(TODO_STATUSES);
export const todoPrioritySchema = z.enum(TODO_PRIORITIES);

const titleSchema = z
	.string()
	.trim()
	.min(1, 'Informe um título')
	.max(200, 'O título deve ter no máximo 200 caracteres');

export const createTodoSchema = z.object({
	title: titleSchema,
	priority: todoPrioritySchema
});

export const updateTodoSchema = z.object({
	id: z.string().min(1),
	title: titleSchema,
	priority: todoPrioritySchema
});

export const updateStatusSchema = z.object({
	id: z.string().min(1),
	status: todoStatusSchema
});

// Filtro da querystring: valor inválido vira `undefined` (sem filtro), não lança.
export const statusFilterSchema = todoStatusSchema.optional().catch(undefined);

export type TodoStatus = z.infer<typeof todoStatusSchema>;
export type TodoPriority = z.infer<typeof todoPrioritySchema>;

export type Todo = {
	id: string;
	userId: string;
	title: string;
	status: TodoStatus;
	priority: TodoPriority;
	createdAt: number;
	updatedAt: number;
};
