import { getCollection } from 'astro:content';
import { normalizeSpeakers } from '../src/lib/speakers.ts';

function fail(msg) {
	console.error(msg);
	process.exitCode = 1;
}

const talks = await getCollection('talks');
const speakers = await getCollection('speakers');

// 1) Every talk should have at least one normalized speaker reference.
for (const t of talks) {
	const refs = normalizeSpeakers({ speakers: t.data.speakers, talker: t.data.talker, coTalkers: t.data.coTalkers });
	if (!refs.length) fail(`Talk '${t.slug}' has no speakers (add speakers: [...] in frontmatter).`);
}

// 2) Backlink sanity: every speaker should have talks if referenced.
for (const s of speakers) {
	const sId = `speakers/${s.slug}`;
	const legacyId = `talkers/${s.slug}`;
	const linked = talks.filter((t) => {
		const refs = normalizeSpeakers({ speakers: t.data.speakers, talker: t.data.talker, coTalkers: t.data.coTalkers });
		return refs.some((r) => {
			const id = typeof r === 'string' ? r : r.id;
			return id === sId || id === legacyId;
		});
	});
	// no hard failure if a speaker has no talks, but it's often a mistake
	if (linked.length === 0) {
		console.warn(`Warning: speaker '${s.slug}' isn't referenced by any talk yet.`);
	}
}

if (!process.exitCode) {
	console.log(`Content OK: ${talks.length} talks, ${speakers.length} speakers.`);
}