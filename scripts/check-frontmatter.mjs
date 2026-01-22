import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = new URL('..', import.meta.url);
const rootPath = fileURLToPath(rootDir);

function fail(msg) {
	console.error(msg);
	process.exitCode = 1;
}

function parseFrontmatter(md) {
	if (!md.startsWith('---')) return null;
	const end = md.indexOf('\n---', 3);
	if (end === -1) return null;
	return md.slice(3, end).trim();
}

function hasSpeakersKey(frontmatter) {
	return /^speakers\s*:/m.test(frontmatter);
}

async function listMd(dirPath) {
	const out = [];
	const entries = await fs.readdir(dirPath, { withFileTypes: true });
	for (const e of entries) {
		const p = path.join(dirPath, e.name);
		if (e.isDirectory()) out.push(...(await listMd(p)));
		else if (e.isFile() && e.name.endsWith('.md')) out.push(p);
	}
	return out;
}

const talksDir = path.join(rootPath, 'src', 'content', 'talks');
const talkFiles = await listMd(talksDir);

for (const f of talkFiles) {
	const md = await fs.readFile(f, 'utf8');
	const fm = parseFrontmatter(md);
	if (!fm) {
		fail(`Missing frontmatter in ${path.relative(rootPath, f)}`);
		continue;
	}
	if (!hasSpeakersKey(fm)) {
		fail(`Talk is missing required 'speakers:' frontmatter -> ${path.relative(rootPath, f)}`);
	}
}

if (!process.exitCode) {
	console.log(`Frontmatter OK: scanned ${talkFiles.length} talks.`);
}
