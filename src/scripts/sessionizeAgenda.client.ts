import { renderSessionizeAgenda } from '../lib/sessionizeClient';

function safeParseJson<T>(value: string | null): T | undefined {
	if (!value) return undefined;
	try {
		return JSON.parse(value) as T;
	} catch {
		return undefined;
	}
}

function init() {
	const roots = document.querySelectorAll<HTMLElement>('[data-sn-sessionize]');
	for (const root of roots) {
		const talkUrlBySessionId = safeParseJson<Record<string, string>>(root.getAttribute('data-talk-url-map'));
		// Fire and forget; errors are handled inside renderSessionizeAgenda.
		void renderSessionizeAgenda(root, talkUrlBySessionId);
	}
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
	init();
}
