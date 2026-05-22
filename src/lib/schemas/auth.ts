import { z } from 'zod';

export const signUpSchema = z.object({
	name: z.string().trim().min(1, 'Informe seu nome'),
	email: z.string().trim().email('Email inválido'),
	password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres')
});

export const signInSchema = z.object({
	email: z.string().trim().email('Email inválido'),
	password: z.string().min(1, 'Informe sua senha')
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
