export function normalize(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase();
}

export function matches(query: string, ...fields: (string | null | undefined)[]): boolean {
	const q = normalize(query);
	if (!q) return true;
	return fields.some((f) => f && normalize(f).includes(q));
}
