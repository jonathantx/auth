import { error, fail } from '@sveltejs/kit';
import * as todos from '$lib/server/todos';
import {
	createTodoSchema,
	updateTodoSchema,
	updateStatusSchema,
	statusFilterSchema
} from '$lib/schemas/todo';
import type { Actions, PageServerLoad } from './$types';

function requireUserId(locals: App.Locals): string {
	if (!locals.user) error(401, 'Não autenticado');
	return locals.user.id;
}

// Trata SQLITE_BUSY como retryável (503) em vez de 500.
function isBusy(e: unknown): boolean {
	return (
		typeof e === 'object' &&
		e !== null &&
		'code' in e &&
		typeof (e as { code: unknown }).code === 'string' &&
		(e as { code: string }).code.startsWith('SQLITE_BUSY')
	);
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = requireUserId(locals);
	const status = statusFilterSchema.parse(url.searchParams.get('status') ?? undefined);
	return {
		todos: todos.listByUser(userId, status),
		status
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const parsed = createTodoSchema.safeParse({
			title: String(form.get('title') ?? ''),
			priority: String(form.get('priority') ?? '')
		});
		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' });
		}
		try {
			todos.create({ userId, ...parsed.data });
		} catch (e) {
			if (isBusy(e)) return fail(503, { error: 'Sistema ocupado, tente novamente.' });
			throw e;
		}
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const parsed = updateTodoSchema.safeParse({
			id: String(form.get('id') ?? ''),
			title: String(form.get('title') ?? ''),
			priority: String(form.get('priority') ?? '')
		});
		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' });
		}
		try {
			const changes = todos.update({ userId, ...parsed.data });
			if (changes === 0) return fail(404, { error: 'Tarefa não encontrada.' });
		} catch (e) {
			if (isBusy(e)) return fail(503, { error: 'Sistema ocupado, tente novamente.' });
			throw e;
		}
		return { success: true };
	},

	updateStatus: async ({ request, locals }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const parsed = updateStatusSchema.safeParse({
			id: String(form.get('id') ?? ''),
			status: String(form.get('status') ?? '')
		});
		if (!parsed.success) {
			return fail(400, { error: parsed.error.issues[0]?.message ?? 'Dados inválidos' });
		}
		try {
			const changes = todos.updateStatus({ userId, ...parsed.data });
			if (changes === 0) return fail(404, { error: 'Tarefa não encontrada.' });
		} catch (e) {
			if (isBusy(e)) return fail(503, { error: 'Sistema ocupado, tente novamente.' });
			throw e;
		}
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const userId = requireUserId(locals);
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		if (!id) return fail(400, { error: 'ID ausente.' });
		try {
			// delete idempotente: changes === 0 (já removida) é sucesso silencioso.
			todos.remove({ id, userId });
		} catch (e) {
			if (isBusy(e)) return fail(503, { error: 'Sistema ocupado, tente novamente.' });
			throw e;
		}
		return { success: true };
	}
};
