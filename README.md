# securitynative website (Astro)

A markdown-first website for the securitynative community event. Content is written as Markdown files in `src/content/`; pages and cross-links are generated automatically (events ↔ talks ↔ talkers ↔ locations).

This README documents how to run the site locally, how content is organized, the reference linking format used in frontmatter, Sessionize integration, validation, and contribution notes for content editors.

Quick summary
- Local dev: install dependencies and run the dev server.
- Edit content: add or update Markdown files under `src/content/`.
- Uploads: place public assets under `public/uploads/` and reference them with absolute paths (starting with `/`).

Prerequisites
- Node.js (LTS) — Node 18+ is recommended (Node 18 or Node 20 LTS).
- npm (bundled with Node)

Quick start

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Available npm scripts
- `npm run dev` — start the Astro dev server
- `npm run build` — build the site for production (runs the `prebuild` script first)
- `npm run preview` — preview the built site locally
- `npm run astro -- <cmd>` — run arbitrary `astro` CLI commands
- `npm run check:content` — run content checks (Astro check + frontmatter validation)

Notes:
- `prebuild` runs `node scripts/fetch-sessionize.mjs` to fetch Sessionize exports before building.

Project structure (important parts)

- `src/content/` — markdown collections used to generate pages
  - `events/` — event pages (dates, links, time plan, sponsors)
  - `talks/` — talk pages (talk content + links to speaker/event/location)
  - `talkers/` — speaker profiles
  - `locations/` — venue pages
  - `organizers/` — organizer profiles
  - `news/` — announcements / calls to action
  - `config.ts` — the frontmatter schema & validation rules (see `src/content/config.ts`)

- `public/uploads/` — public assets referenced from frontmatter (use absolute paths starting with `/`)
  - `avatars/talkers/`
  - `avatars/organizers/`
  - `events/<event-slug>/` (recap photos)
  - `talks/pdfs/` (slide PDFs)

- `src/pages/` and `src/components/` — site pages and UI components
- `scripts/` — small utilities used during build (e.g. Sessionize fetch and frontmatter checks)

Reference format (how linking works)

When a frontmatter field expects a reference to another collection, use the format:

```
<collection>/<slug>
```

- `slug` is the markdown filename without the `.md` extension.

Examples:
- `location: locations/central-hall`
- `talker: talkers/jordan-stub`
- `event: events/securitynative-2026`
- `timePlan[].talk: talks/stub-linked-talk`

What the site provides automatically
- A talk will show its linked talker, event, and location.
- An event will list all talks that reference it.
- A location will list events/talks that reference it.
- A talker will list all talks that reference them.

Content frontmatter: short examples

Below are minimal frontmatter examples for each collection — place each in `src/content/<collection>/<slug>.md`.

1) Location: `src/content/locations/my-venue.md`

```yaml
---
name: My Venue
shortName: My Venue
address: "Example Street 12"
postalCode: "10115"
city: Berlin
region: Berlin
country: Germany
timezone: Europe/Berlin
coordinates:
  lat: 52.5200
  lng: 13.4050
mapsUrl: https://www.openstreetmap.org/
websiteUrl: https://example.com
photoPaths: []
accessibility: []
---

Markdown description of the venue.
```

2) Event: `src/content/events/securitynative-2026.md`

```yaml
---
title: securitynative 2026
series: securitynative
edition: "2026 Q4"
dateStart: 2026-10-09
location: locations/my-venue
registrationUrl: https://example.com
cfpOpen: false
# Optional time plan
timePlan:
  - time: "18:00"
    title: Doors open
  - time: "18:30"
    title: Welcome
    description: "House rules and agenda overview."
# Optional gallery
galleryPaths: []
links: []
---

Event description in markdown.
```

3) Talker (speaker): `src/content/talkers/jane-doe.md`

```yaml
---
name: Jane Doe
title: Security Engineer
company: Example Corp
bio: "Short bio shown on cards and the talk sidebar."
avatarPath: /uploads/avatars/talkers/jane.jpg
featured: false
---

Longer markdown bio.
```

4) Talk: `src/content/talks/my-talk.md`

```yaml
---
title: "Threat Modeling That Sticks"
talker: talkers/jane-doe
event: events/securitynative-2026
location: locations/my-venue
dateTime: 2026-10-09T18:45:00+02:00
durationMinutes: 30
language: en
slidesPdfPath: /uploads/talks/pdfs/my-talk.pdf
---

Talk abstract in markdown.
```

5) Organizer: `src/content/organizers/alex-organizer.md`

```yaml
---
name: Alex Organizer
role: Event Lead
roleBadges:
  - label: Event Lead
    color: "#1f6feb"
badges: []
bio: "Keeps the event welcoming and useful."
avatarPath: /uploads/avatars/organizers/alex.jpg
---

Organizer bio in markdown.
```

6) News item: `src/content/news/tickets-open.md`

```yaml
---
title: Tickets are open
date: 2026-01-22
summary: "Secure your spot for the next edition."
kind: cta
priority: 10
pinned: false
cta:
  label: Get tickets
  url: https://example.com
---

Optional longer post in markdown.
```

Sessionize integration (optional)

Events can render an agenda by fetching JSON from Sessionize. This project proxies Sessionize through an internal API to avoid CORS and to allow mapping Sessionize session IDs to local talks.

To enable Sessionize on an event's frontmatter:

```yaml
sessionize:
  enabled: true
  id: jl4ktls0          # Sessionize event ID
  view: GridSmart       # optional (default: GridSmart)
  timezone: Europe/Vienna
  sessionIdToTalk:
    "14022": talks/stub-linked-talk
    "14023": talks/threat-modeling-that-sticks
```

Notes:
- `sessionIdToTalk` keys must be strings (Sessionize uses numeric IDs) and values must be references (`talks/<slug>`).
- The `prebuild` script (`node scripts/fetch-sessionize.mjs`) fetches Sessionize exports and writes JSON into `public/sessionize/` before `npm run build`.
- Client-side code uses the mapping to turn Sessionize session titles into links to local talk pages when available.

Frontmatter validation and schema

The frontmatter fields and validation rules live in `src/content/config.ts`. If you change the schema, run the Astro sync command to update generated types and validation:

```bash
npm run astro -- sync
```

Run content checks before opening PRs:

```bash
npm run check:content
```

Uploads and public paths

All public assets (images, PDFs) should be placed under `public/uploads/`. In frontmatter always use absolute paths that start with `/`, for example:

- avatar: `/uploads/avatars/talkers/jane.jpg`
- slides PDF: `/uploads/talks/pdfs/my-talk.pdf`
- gallery image: `/uploads/events/securitynative-2026/01.jpg`

Why absolute paths? The site expects public paths and they remain valid regardless of the page URL.

Contribution notes for content editors

- Add or edit Markdown files in `src/content/<collection>/`.
- Add any public assets under `public/uploads/` and reference them with absolute paths in frontmatter.
- Run `npm run check:content` locally to catch frontmatter/schema issues.
- If you modify the schema in `src/content/config.ts`, run `npm run astro -- sync` to update types.
- Open a pull request with your content changes. Include any new uploads in the PR (or provide them to maintainers if large/non-repository assets are preferred).

Troubleshooting

- If pages fail to build due to frontmatter, run `npm run check:content` and inspect the output. It combines `astro check` and a specialized frontmatter validator.
- If Sessionize data is stale or missing, ensure `prebuild` ran (it runs automatically during `npm run build`) or run `node scripts/fetch-sessionize.mjs` manually.

Further tips and where to look in the codebase

- Frontmatter validation: `src/content/config.ts`
- Sessionize fetcher: `scripts/fetch-sessionize.mjs`
- Sessionize client-side rendering: `src/scripts/sessionizeAgenda.client.ts` and `src/components/SessionizeAgenda.astro`
- Content collections and display logic: check `src/pages/` and `src/components/`

License / Code of Conduct

This repo doesn't include a specific license file by default. When contributing, follow the project's contribution guidelines in PR descriptions and coordinate with maintainers.

----

If you'd like, I can:
- Add a small checklist of content PR requirements (naming conventions, image sizes), or
- Add example images under `public/uploads/` and example content files to serve as templates.

## Accessibility symbols (locations + events)

Location entries can declare accessibility features via frontmatter. These are shown:

- on the **location page** under “Accessibility”
- on the **event page** inside the event’s “Location” section (pulled from the referenced location)

### How to add features

In a location markdown file in `src/content/locations/*.md`, add an `accessibility` list:

- `accessibility: ["Wheelchair accessible", "Quiet room"]`

### Symbol mapping

The UI automatically chooses a symbol based on the label text (case-insensitive substring match):

- `♿` if the label contains `wheel` (e.g. “Wheelchair accessible”)
- `🤫` if the label contains `quiet` (e.g. “Quiet room”)
- `🦻` if the label contains `hearing` or `caption` (e.g. “Hearing loop”, “Live captions”)
- `🪜` if the label contains `step` or `stairs` (e.g. “Step-free access”, “No stairs”)
- `•` fallback for anything else

Tip: keep labels short and user-facing; the matching is flexible so you don’t need an exact vocabulary.
