import { getEntry } from 'astro:content';
import { slugify } from './slug';

export type Organizer = {
	slug: string;
	name: string;
	role?: string;
	roles: string[];
	country?: string;
	roleBadges?: { label: string; color?: string }[];
	badges?: { label: string; color?: string }[];
	bio?: string;
	email?: string;
	social?: {
		website?: string;
		linkedin?: string;
		twitter?: string;
		github?: string;
		mastodon?: string;
		bluesky?: string;
		youtube?: string;
		instagram?: string;
	};
	avatarPath?: string;
	featured?: boolean;
	sessionizeProfileUrl?: string;
	sessionizeSpeakerId?: string;
};

export async function getOrganizersEntry() {
	const entry = await getEntry('organizers', 'index');
	if (!entry) throw new Error('Missing organizers entry: src/content/organizers/index.json');
	return entry;
}

export async function getOrganizers(): Promise<Organizer[]> {
	const entry = await getOrganizersEntry();
	const organizers = (entry.data.organizers ?? []).map((o) => ({
		...o,
		slug: o.slug ?? slugify(o.name),
	}));

	organizers.sort((a, b) => a.name.localeCompare(b.name));
	return organizers;
}

export async function getOrganizerBySlug(slug: string): Promise<Organizer | undefined> {
	const organizers = await getOrganizers();
	return organizers.find((o) => o.slug === slug);
}
