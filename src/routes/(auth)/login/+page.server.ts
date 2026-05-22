import { redirect, fail } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import { auth } from '$lib/server/auth';
import { signInSchema } from '$lib/schemas/auth';
import { safeRedirectTo } from '$lib/server/redirect';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.session) redirect(303, '/dashboard');
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const values = {
			email: String(form.get('email') ?? ''),
			password: String(form.get('password') ?? '')
		};
		const redirectTo = safeRedirectTo(form.get('redirectTo'));

		const parsed = signInSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, { email: values.email, error: 'Email ou senha inválidos' });
		}

		try {
			await auth.api.signInEmail({
				body: { email: parsed.data.email, password: parsed.data.password },
				headers: request.headers
			});
		} catch (e) {
			if (e instanceof APIError) {
				return fail(400, { email: values.email, error: 'Email ou senha inválidos' });
			}
			throw e;
		}

		redirect(303, redirectTo);
	}
};
