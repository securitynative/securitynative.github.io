import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

function sanitizeView(view) {
	const allowed = new Set(['GridSmart', 'Grid', 'Sessions', 'Speakers']);
	return allowed.has(view) ? view : 'GridSmart';
}

async function fetchJson(url) {
	const res = await fetch(url, {
		headers: {
			Accept: 'application/json',
			'User-Agent': 'securitynative-website-build',
		},
	});
	if (!res.ok) {
		const text = await res.text().catch(() => '');
		throw new Error(`Fetch failed ${res.status} for ${url}${text ? `\n${text}` : ''}`);
	}
	return await res.text();
}

async function main() {
	const root = process.cwd();
	const outDir = path.join(root, 'public', 'sessionize');
	await mkdir(outDir, { recursive: true });

	const idsRaw = process.env.SESSIONIZE_IDS || '';
	const ids = idsRaw
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);

	if (ids.length === 0) {
		console.log('[sessionize] No SESSIONIZE_IDS provided; skipping fetch.');
		return;
	}

	const view = sanitizeView(process.env.SESSIONIZE_VIEW || 'GridSmart');

	let okCount = 0;
	for (const id of ids) {
		const upstreamUrl = `https://sessionize.com/api/v2/${encodeURIComponent(id)}/view/${encodeURIComponent(view)}`;
		const body = await fetchJson(upstreamUrl);
		const fileName = `${id}-${view}.json`;
		await writeFile(path.join(outDir, fileName), body, 'utf8');
		okCount++;
		console.log(`[sessionize] Saved ${fileName}`);
	}

	console.log(`[sessionize] Done. Generated ${okCount} file(s) in public/sessionize/.`);
}

main().catch((err) => {
	console.error('[sessionize] ERROR', err);
	process.exitCode = 1;
});
