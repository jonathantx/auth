import { redirect, fail } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { auth } from '$lib/server/auth';
import { signUpSchema } from '$lib/schemas/auth';
import type { Actions, PageServerLoad } from './$types';
import { safeRedirectTo } from '$lib/server/redirect';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.session) redirect(303, '/dashboard');
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const values = {
			name: String(form.get('name') ?? ''),
			email: String(form.get('email') ?? ''),
			password: String(form.get('password') ?? '')
		};
		const redirectTo = safeRedirectTo(form.get('redirectTo'));

		const parsed = signUpSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				email: values.email,
				name: values.name,
				error: parsed.error.issues[0]?.message ?? 'Dados inválidos'
			});
		}

		try {
			await auth.api.signUpEmail({
				body: {
					name: parsed.data.name,
					email: parsed.data.email,
					password: parsed.data.password
				},
				headers: request.headers
			});
		} catch (e) {
			if (e instanceof APIError) {
				return fail(400, {
					email: values.email,
					name: values.name,
					error: 'Não foi possível criar a conta com esses dados.'
				});
			}
			throw e;
		}

		redirect(303, redirectTo);
	}
};
