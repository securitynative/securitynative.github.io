import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const ORGANIZERS_MD = path.join(ROOT, 'src', 'content', 'organizers', 'index.md');
const AVATAR_DIR = path.join(ROOT, 'public', 'uploads', 'avatars', 'organizers');

const MAX_AGE_MS = Number(process.env.ORGANIZER_AVATAR_MAX_AGE_MS ?? 2 * 24 * 60 * 60 * 1000); // 2 days
const FORCE = process.env.ORGANIZER_AVATAR_FORCE === '1' || process.env.ORGANIZER_AVATAR_FORCE === 'true';

function splitFrontmatter(md) {
	// Data file is YAML (not JSON) right now; keep the same parser, but update error msg.
	if (!md.startsWith('---')) throw new Error('Organizers file has no frontmatter');
	const end = md.indexOf('\n---\n', 3);
	if (end === -1) throw new Error('Organizers file frontmatter is not closed');
	const fmRaw = md.slice(3, end + 1);
	const body = md.slice(end + '\n---\n'.length);
	return { fmRaw, body };
}

function extractOrganizerBlocks(fmRaw) {
	const lines = fmRaw.split(/\r?\n/);
	const startIdx = lines.findIndex((l) => /^organizers:\s*$/.test(l));
	if (startIdx === -1) return [];

	const blocks = [];
	let i = startIdx + 1;
	while (i < lines.length) {
		// Organizer item starts with two spaces + dash
		if (!/^\s{2}-\s+/.test(lines[i])) {
			i++;
			continue;
		}
		const itemStart = i;
		i++;
		while (i < lines.length && !/^\s{2}-\s+/.test(lines[i])) i++;
		blocks.push({ start: itemStart, end: i });
	}
	return { lines, startIdx, blocks };
}

function getField(blockLines, key) {
	const re = new RegExp(`^\\s{4}${key}:\\s*(.+?)\\s*$`);
	for (const l of blockLines) {
		const m = l.match(re);
		if (m) return m[1].replace(/^"|"$/g, '').trim();
	}
	return undefined;
}

function setField(blockLines, key, value) {
	const re = new RegExp(`^(\\s{4}${key}:\\s*)(.+?)\\s*$`);
	for (let i = 0; i < blockLines.length; i++) {
		if (re.test(blockLines[i])) {
			blockLines[i] = `    ${key}: "${value.replace(/"/g, '\\"')}"`;
			return;
		}
	}
	// insert after name if possible, else append
	const nameIdx = blockLines.findIndex((l) => /^\s{4}name:\s*/.test(l));
	const insertAt = nameIdx >= 0 ? nameIdx + 1 : blockLines.length;
	blockLines.splice(insertAt, 0, `    ${key}: "${value.replace(/"/g, '\\"')}"`);
}

function parseOgMeta(html) {
	const ogTitle = (html.match(/property="og:title" content="([^"]+)"/i) || [])[1];
	const ogImage = (html.match(/property="og:image" content="([^"]+)"/i) || [])[1];
	const ogDesc = (html.match(/property="og:description" content="([^"]+)"/i) || [])[1];
	return { ogTitle, ogImage, ogDesc };
}

function unescapeHtml(s) {
	return (s || '')
		.replace(/&amp;/g, '&')
		.replace(/&#39;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/\s+/g, ' ')
		.trim();
}

function extFromUrl(u) {
	try {
		const p = new URL(u).pathname;
		const ext = p.split('.').pop();
		if (!ext) return undefined;
		const clean = ext.toLowerCase();
		return ['png', 'jpg', 'jpeg', 'webp'].includes(clean) ? clean : undefined;
	} catch {
		return undefined;
	}
}

async function isStale(filePath) {
	try {
		const s = await stat(filePath);
		const age = Date.now() - s.mtimeMs;
		return age > MAX_AGE_MS;
	} catch {
		return true; // missing => stale
	}
}

async function fetchProfile(profileUrl) {
	const res = await fetch(profileUrl, {
		headers: {
			'User-Agent': 'securitynative-website-build',
			Accept: 'text/html',
		},
	});
	if (!res.ok) {
		throw new Error(`Failed to fetch profile ${res.status}: ${profileUrl}`);
	}
	return await res.text();
}

async function downloadBinary(url) {
	const res = await fetch(url, {
		headers: {
			'User-Agent': 'securitynative-website-build',
			Accept: '*/*',
		},
	});
	if (!res.ok) throw new Error(`Failed to download ${res.status}: ${url}`);
	return Buffer.from(await res.arrayBuffer());
}

async function main() {
	await mkdir(AVATAR_DIR, { recursive: true });

	const md = await readFile(ORGANIZERS_MD, 'utf8');
	const { fmRaw, body } = splitFrontmatter(md);
	const parsed = extractOrganizerBlocks(fmRaw);
	if (!parsed || parsed.blocks.length === 0) {
		console.log('[organizers] No organizers found; skipping avatar sync.');
		return;
	}

	const { lines, blocks } = parsed;

	let updatedFrontmatter = false;
	let fetchedCount = 0;
	let skippedCount = 0;
	let missingProfileCount = 0;

	for (const b of blocks) {
		const blockLines = lines.slice(b.start, b.end);

		const slug = getField(blockLines, 'slug')?.replace(/^"|"$/g, '');
		const profileUrl = getField(blockLines, 'sessionizeProfileUrl');
		if (!profileUrl || !profileUrl.includes('sessionize.com/')) {
			missingProfileCount++;
			continue;
		}

		// Decide file target based on slug + og:image ext
		let currentAvatarPath = getField(blockLines, 'avatarPath');
		let currentAvatarAbs = undefined;
		if (currentAvatarPath && currentAvatarPath.startsWith('/')) {
			currentAvatarAbs = path.join(ROOT, 'public', currentAvatarPath);
		}

		const stale = FORCE || !currentAvatarAbs || (await isStale(currentAvatarAbs));
		if (!stale) {
			skippedCount++;
			continue;
		}

		// Fetch sessionize page and extract og:image
		let html;
		try {
			html = await fetchProfile(profileUrl);
		} catch (e) {
			console.warn('[organizers] profile fetch failed', profileUrl, e instanceof Error ? e.message : e);
			continue;
		}

		const { ogImage, ogDesc } = parseOgMeta(html);
		const avatarUrl = ogImage && ogImage.includes('/image/') ? ogImage : undefined;

		// Optionally update bio if missing and og:description exists
		const bio = getField(blockLines, 'bio');
		if ((!bio || bio === '""') && ogDesc) {
			setField(blockLines, 'bio', unescapeHtml(ogDesc));
			updatedFrontmatter = true;
		}

		if (!avatarUrl) {
			// keep avatarPath as is (or unset) and move on
			console.log(`[organizers] No usable og:image for ${profileUrl} (slug=${slug ?? 'n/a'}).`);
			continue;
		}

		const ext = extFromUrl(avatarUrl) ?? 'jpg';
		const safeSlug = slug || new URL(profileUrl).pathname.split('/').filter(Boolean).pop() || 'organizer';
		const fileName = `${safeSlug}.${ext === 'jpeg' ? 'jpg' : ext}`;
		const outAbs = path.join(AVATAR_DIR, fileName);
		const outPublic = `/uploads/avatars/organizers/${fileName}`;

		try {
			const buf = await downloadBinary(avatarUrl);
			await writeFile(outAbs, buf);
			fetchedCount++;
			console.log(`[organizers] Updated avatar for ${safeSlug} -> ${outPublic}`);
			setField(blockLines, 'avatarPath', outPublic);
			updatedFrontmatter = true;
		} catch (e) {
			console.warn('[organizers] avatar download failed', avatarUrl, e instanceof Error ? e.message : e);
			continue;
		}

		// write back this organizer block
		lines.splice(b.start, b.end - b.start, ...blockLines);
	}

	if (updatedFrontmatter) {
		const newFmRaw = lines.join('\n');
		const out = `---${newFmRaw}\n---${body}`;
		await writeFile(ORGANIZERS_MD, out, 'utf8');
	}

	console.log(
		`[organizers] Avatar sync done. fetched=${fetchedCount} skipped=${skippedCount} missingProfileUrl=${missingProfileCount} updatedFrontmatter=${updatedFrontmatter}`,
	);
}

main().catch((err) => {
	console.error('[organizers] ERROR', err);
	process.exitCode = 1;
});
