export function formatDate(date: Date | undefined) {
	if (!date) return '';
	return new Intl.DateTimeFormat('en', {
		year: 'numeric',
		month: 'short',
		day: '2-digit',
	}).format(date);
}

export function formatDateTime(date: Date | undefined) {
	if (!date) return '';
	return new Intl.DateTimeFormat('en', {
		year: 'numeric',
		month: 'short',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
	}).format(date);
}
