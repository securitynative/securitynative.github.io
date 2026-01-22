import type { ReferenceDataEntry } from 'astro:content';

export type SpeakerRef = ReferenceDataEntry<'speakers', string>;

export function speakerUrlFromEntry(entry: { slug: string }): string {
	return `/speakers/${entry.slug}`;
}

export async function resolveSpeakerEntry(ref: SpeakerRef, getEntry: any) {
	const id = ref.id;
	if (!id) return null;
	const [, slug] = id.split('/');
	if (!slug) return null;
	return (await getEntry('speakers', slug)) ?? null;
}
