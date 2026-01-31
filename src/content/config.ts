import { defineCollection, reference, z } from 'astro:content';

const socialSchema = z
	.object({
		website: z.string().url().optional(),
		linkedin: z.string().url().optional(),
		twitter: z.string().url().optional(),
		github: z.string().url().optional(),
		mastodon: z.string().url().optional(),
		bluesky: z.string().url().optional(),
		youtube: z.string().url().optional(),
		instagram: z.string().url().optional(),
	})
	.optional();

const sponsorTierSchema = z.enum(['community', 'bronze', 'silver', 'gold', 'platinum', 'partner']);

const publicPath = () => z.string().refine((s) => s.startsWith('/'), { message: 'Must be a public path starting with /' });

// GitHub-style colored badge (not a link)
const badgeSchema = z.object({
	label: z.string(),
	// CSS color value e.g. "#1f6feb" or "rgb(…)". Optional.
	color: z.string().optional(),
});

const speakers = defineCollection({
	type: 'content',
	schema: () =>
		z.object({
			name: z.string(),
			slugOverride: z.string().optional(),
			title: z.string().optional(),
			company: z.string().optional(),
			bio: z.string().optional(),
			location: z.string().optional(),
			pronouns: z.string().optional(),
			languages: z.array(z.string()).default([]),
			tags: z.array(z.string()).default([]),
			badges: z.array(badgeSchema).default([]),
			email: z.string().email().optional(),
			social: socialSchema,
			avatarPath: publicPath().optional(),
			featured: z.boolean().default(false),
		}),
});

const locations = defineCollection({
	type: 'content',
	schema: () =>
		z.object({
			name: z.string(),
			shortName: z.string().optional(),
			address: z.string().optional(),
			postalCode: z.string().optional(),
			city: z.string().optional(),
			region: z.string().optional(),
			country: z.string().optional(),
			timezone: z.string().optional(),
			coordinates: z
				.object({
					lat: z.number(),
					lng: z.number(),
				})
				.optional(),
			mapsUrl: z.string().url().optional(),
			websiteUrl: z.string().url().optional(),
			photoPaths: z.array(publicPath()).default([]),
			accessibility: z.array(z.string()).default([]),
		}),
});

const organizersPage = defineCollection({
	type: 'content',
	schema: () =>
		z.object({
			// Optional page metadata for the organizers index page
			title: z.string().default('Organizers'),
			description: z.string().optional(),

			// Single source of truth: all organizers in one file
			organizers: z
				.array(
					z.object({
						// optional explicit slug to keep stable URLs
						slug: z.string().min(1).optional(),
						name: z.string(),
						role: z.string().optional(),
						roles: z.array(z.string()).default([]),
						country: z.string().optional(),
						roleBadges: z.array(badgeSchema).default([]),
						badges: z.array(badgeSchema).default([]),
						bio: z.string().optional(),
						email: z.string().email().optional(),
						social: socialSchema,
						avatarPath: publicPath().optional(),
						featured: z.boolean().default(false),

						// Sessionize integration (link to profile)
						sessionizeProfileUrl: z.string().url().optional(),
						// If you prefer storing just an id
						sessionizeSpeakerId: z.string().min(1).optional(),
					}),
				)
				.default([]),
		}),
});

const events = defineCollection({
	type: 'content',
	schema: () =>
		z.object({
			title: z.string(),
			subtitle: z.string().optional(),
			series: z.string().default('securitynative'),
			edition: z.string().optional(),
			dateStart: z.coerce.date(),
			dateEnd: z.coerce.date().optional(),
			// `status` is optional now; pages compute it from dates automatically
			status: z.enum(['upcoming', 'past', 'cancelled']).optional(),
			location: reference('locations').optional(),
			timezone: z.string().optional(),
			capacity: z.number().int().positive().optional(),

			// Event recap / stats (used on past events)
			attendeeCount: z.number().int().nonnegative().optional(),
			// Optional additional stats (all optional)
			rsvpCount: z.number().int().nonnegative().optional(),
			talkCount: z.number().int().nonnegative().optional(),
			speakerCount: z.number().int().nonnegative().optional(),
			sponsorCount: z.number().int().nonnegative().optional(),

			// Agenda / time plan (optional). Times are strings to allow "18:00" etc.
			timePlan: z
				.array(
					z.object({
						time: z.string(),
						title: z.string(),
						description: z.string().optional(),
						// optional link to a talk entry
						talk: reference('talks').optional(),
					}),
				)
				.default([]),

			registrationUrl: z.string().url().optional(),
			ticketUrl: z.string().url().optional(),
			cfsUrl: z.string().url().optional(),
			cfsOpen: z.boolean().default(false),
			scheduleUrl: z.string().url().optional(),
			sponsors: z
				.array(
					z.object({
						name: z.string(),
						tier: sponsorTierSchema.optional(),
						url: z.string().url().optional(),
						logoPath: publicPath().optional(),
					}),
				)
				.default([]),
			heroImagePath: publicPath().optional(),
			// Prefer up to 10 photos for recap carousel
			galleryPaths: z.array(publicPath()).default([]),
			links: z
				.array(
					z.object({
						label: z.string(),
						url: z.string().url(),
					}),
				)
				.default([]),

			// Optional Sessionize integration (Agenda)
			sessionize: z
				.object({
					// Toggle to render the agenda from Sessionize on the event page
					enabled: z.boolean().default(false),
					// Sessionize event ID used in their API URLs (e.g. https://sessionize.com/api/v2/<id>/view/GridSmart)
					id: z.string().min(1).optional(),
					// Sessionize view endpoint. GridSmart is the default.
					view: z.string().default('GridSmart'),
					// Optional IANA timezone for display (e.g. Europe/Zurich). Falls back to event.timezone.
					timezone: z.string().optional(),
					// Optional mapping from Sessionize session ID -> local talk entry
					// Example:
					// sessionIdToTalk:
					//   "14022": talks/stub-linked-talk
					sessionIdToTalk: z.record(reference('talks')).default({}),
				})
				.optional(),

			// Optional: hide the recap stats card UI (even if stats exist)
			hideRecapStats: z.boolean().default(false),
		}),
});

const talks = defineCollection({
	type: 'content',
	schema: z
		.object({
			title: z.string(),
			subtitle: z.string().optional(),
			summary: z.string().optional(),
			speakers: z.array(reference('speakers')).min(1),
			event: reference('events').optional(),
			location: reference('locations').optional(),
			dateTime: z.coerce.date().optional(),
			durationMinutes: z.number().int().positive().optional(),
			track: z.string().optional(),
			room: z.string().optional(),
			language: z.string().optional(),
			tags: z.array(z.string()).default([]),
			badges: z.array(badgeSchema).default([]),
			format: z.enum(['talk', 'workshop', 'panel', 'lightning']).default('talk'),
			slidesPdfPath: publicPath().optional(),
			slidesUrl: z.string().url().optional(),
			videoUrl: z.string().url().optional(),
			codeUrl: z.string().url().optional(),
			notesUrl: z.string().url().optional(),
			resources: z
				.array(
					z.object({
						label: z.string(),
						url: z.string().url(),
					}),
				)
				.default([]),
		}),
});

const news = defineCollection({
	type: 'content',
	schema: () =>
		z.object({
			title: z.string(),
			// Used for ordering on the front page
			date: z.coerce.date(),
			summary: z.string().optional(),
			kind: z.enum(['cta', 'post']).default('cta'),
			// Higher priority surfaces first among same date
			priority: z.number().int().default(0),
			pinned: z.boolean().default(false),
			// Optional active window (useful for ticket/CFP announcements)
			startAt: z.coerce.date().optional(),
			endAt: z.coerce.date().optional(),
			cta: z
				.object({
					label: z.string(),
					url: z.string(),
				})
				.optional(),
		}),
});

export const collections = {
	speakers,
	locations,
	organizers: organizersPage,
	events,
	talks,
	news,
};
