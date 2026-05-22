// Valida um destino de redirect interno para evitar open-redirect.
// Só aceita paths relativos da própria app (começa com "/", não "//", sem esquema).
export function safeRedirectTo(value: FormDataEntryValue | string | null, fallback = '/dashboard'): string {
	if (typeof value !== 'string' || value.length === 0) return fallback;
	const decoded = decodeURIComponent(value);
	if (!decoded.startsWith('/') || decoded.startsWith('//') || decoded.includes('://')) {
		return fallback;
	}
	return decoded;
}
