# securitynative website (Astro)

This is a **markdown-first** website for the **securitynative** community event.

It’s designed for **content editors**: you add markdown files, and the site automatically creates pages and cross-links (events ↔ talks ↔ talkers ↔ locations).

---

## Run locally

```sh
npm install
npm run dev
```

---

## Project structure (what you’ll touch)

### Content (you will edit these)

All content lives in:

- `src/content/events/` — event pages (dates, links, time plan, sponsors)
- `src/content/talks/` — talk pages (the talk itself + links to speaker/event/location)
- `src/content/talkers/` — speaker profiles
- `src/content/locations/` — venue pages
- `src/content/organizers/` — organizer profiles
- `src/content/news/` — announcements / calls to action

### Uploads / images / PDFs

All public assets live in:

- `public/uploads/avatars/talkers/`
- `public/uploads/avatars/organizers/`
- `public/uploads/events/<event-slug>/` (recap photos)
- `public/uploads/talks/pdfs/` (slide PDFs)

In frontmatter, always use **absolute paths** starting with `/`.

Example:

```yaml
avatarPath: /uploads/avatars/talkers/jordan.jpg
slidesPdfPath: /uploads/talks/pdfs/my-talk.pdf
```

---

## How linking works (important)

A lot of “magic” in this site comes from **references**.

### Reference format

When a field expects a reference, you link like this:

```
<collection>/<slug>
```

The `slug` is the markdown filename **without** `.md`.

Examples:

- `location: locations/central-hall`
- `talker: talkers/jordan-stub`
- `event: events/securitynative-2026`
- `timePlan[].talk: talks/stub-linked-talk`

### What you get automatically

- A **talk** will show its linked **talker**, **event**, and **location**.
- An **event** will list all talks that link to it.
- A **location** will list events/talks that link to it.
- A **talker** will list all talks that link to them.

---

## Adding content (step-by-step)

### 1) Add a location

Create: `src/content/locations/my-venue.md`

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
accessibility:
  - wheelchair accessible
  - quiet room
---

Markdown description of the venue.
```

### 2) Add an event

Create: `src/content/events/securitynative-2026-q4.md`

```yaml
---
title: securitynative 2026
subtitle: "Practical security for modern teams"
series: securitynative
edition: "2026 Q4"

dateStart: 2026-10-09
# optional:
# dateEnd: 2026-10-09

location: locations/my-venue

registrationUrl: https://example.com
ticketUrl: https://example.com
cfpUrl: https://example.com
cfpOpen: true
scheduleUrl: https://example.com

# optional agenda (time plan)
# optional link to a talk:
# talk: talks/<talk-slug>
timePlan:
  - time: "18:00"
    title: Doors open
  - time: "18:30"
    title: Welcome
    description: "House rules and agenda overview."

# optional past-event recap
attendeeCount: 180
# recommended: up to ~10 recap photos
galleryPaths:
  - /uploads/events/securitynative-2026-q4/01.jpg

# optional extra links
links:
  - label: Livestream
    url: https://example.com

# optional sponsors
sponsors:
  - name: Example Corp
    tier: gold
    url: https://example.com
    logoPath: /uploads/sponsors/example.svg
---

Event description in markdown.
```

### 3) Add a talker (speaker)

Create: `src/content/talkers/jane-doe.md`

```yaml
---
name: Jane Doe
slugOverride: jane-doe # optional

title: Security Engineer
company: Example Corp
bio: "Short bio shown on cards and the talk sidebar."
location: "Remote"
pronouns: she/her
languages: ["en"]
tags: ["appsec", "platform"]

badges:
  - label: Speaker
    color: "#1f6feb"

email: jane@example.com # optional
social:
  website: https://example.com
  linkedin: https://example.com
  github: https://github.com/example

avatarPath: /uploads/avatars/talkers/jane.jpg
featured: false
---

Longer markdown bio.
```

### 4) Add a talk

Create: `src/content/talks/my-talk.md`

```yaml
---
title: "Threat Modeling That Sticks"
subtitle: "Make it part of everyday delivery"
summary: "A lightweight approach teams can adopt without slowing down."

# required
talker: talkers/jane-doe

# optional
coTalkers: []
event: events/securitynative-2026-q4
location: locations/my-venue

dateTime: 2026-10-09T18:45:00+02:00
durationMinutes: 30
track: Main
room: Auditorium
language: en

tags: ["threat-modeling"]

badges:
  - label: Threat Modeling
    color: "#8250df"

slidesPdfPath: /uploads/talks/pdfs/my-talk.pdf
slidesUrl: https://example.com
videoUrl: https://example.com
codeUrl: https://example.com
notesUrl: https://example.com

resources:
  - label: Reference article
    url: https://example.com
---

Talk abstract in markdown.
```

### 5) Add an organizer

Create: `src/content/organizers/alex-organizer.md`

```yaml
---
name: Alex Organizer
role: Event Lead
roles: ["Event Lead", "Program"]
country: Germany

roleBadges:
  - label: Event Lead
    color: "#1f6feb"
  - label: Program
    color: "#8250df"

badges:
  - label: Volunteer
    color: "#2da44e"

bio: "Keeps the event welcoming and useful."
avatarPath: /uploads/avatars/organizers/alex.jpg
social:
  website: https://example.com
featured: false
---

Organizer bio in markdown.
```

### 6) Add a news item

Create: `src/content/news/tickets-open.md`

```yaml
---
title: Tickets are open
# ordering & display
date: 2026-01-22
summary: "Secure your spot for the next edition."
kind: cta
priority: 10
pinned: false

# optional active window (only show on homepage during this period)
startAt: 2026-01-01
endAt: 2026-12-31

cta:
  label: Get tickets
  url: https://example.com
---

Optional longer post in markdown.
```

---

## Sessionize agenda (optional, client-rendered)

Events can optionally render an agenda from **Sessionize** (GridSmart by default). This avoids CORS issues by proxying the Sessionize request through a same-origin API route.

### Enable Sessionize on an event

In an event markdown file (e.g. `src/content/events/securitynative-2026.md`):

```yaml
sessionize:
  enabled: true
  # Sessionize event ID (used by their API)
  id: jl4ktls0
  # optional: view endpoint (default: GridSmart)
  view: GridSmart
  # optional: timezone for display
  timezone: Europe/Vienna
```

### Link Sessionize sessions to local talk pages

You can map **Sessionize session IDs** to your local `talks/**` entries. When a Sessionize session renders, its title becomes a clickable link to the matching talk page.

```yaml
sessionize:
  enabled: true
  id: jl4ktls0
  sessionIdToTalk:
    "14022": talks/stub-linked-talk
    "14023": talks/threat-modeling-that-sticks
```

Notes:
- Keys must be **strings** (Sessionize IDs).
- Values are **references** (`talks/<slug>`).
- If a session ID is not in the map, the title renders as plain text.

### How it works (implementation)

- Event page: `src/pages/events/[slug].astro`
  - Builds a `talkUrlBySessionId` map from `sessionize.sessionIdToTalk`.
  - Passes that to the agenda component.
- Agenda component: `src/components/SessionizeAgenda.astro`
  - Renders a placeholder and loads a small client script.
- Client script: `src/scripts/sessionizeAgenda.client.ts`
  - Fetches agenda JSON from `/api/sessionize.json?...` and renders it.
- Rendering: `src/lib/sessionizeClient.ts`
  - Uses `talkUrlBySessionId[sessionId]` to turn the session title into a link.

### Concurrent sessions (side-by-side)

If Sessionize returns multiple sessions with the same `startsAt`/`endsAt` window, they’re grouped into the same “timeslot row” and rendered side-by-side.

### Styling

Sessionize agenda styles live in:

- `src/styles/components/sessionize-agenda.css`

If you want to tune layout/spacing (timeline rail, badge offsets, concurrent columns), adjust the CSS there.

---

## All frontmatter fields (reference)

All fields are validated in `src/content/config.ts`.

### `events`
- `title` (string, required)
- `subtitle` (string)
- `series` (string, default: `securitynative`)
- `edition` (string)
- `dateStart` (date, required)
- `dateEnd` (date)
- `status` (`upcoming|past|cancelled`) *(optional; usually computed from dates)*
- `location` (reference: `locations/<slug>`)
- `timezone` (string)
- `capacity` (number)
- `attendeeCount` (number)
- `timePlan` (array)
  - `time` (string, required)
  - `title` (string, required)
  - `description` (string)
  - `talk` (reference: `talks/<slug>`)
- `registrationUrl` (url)
- `ticketUrl` (url)
- `cfpUrl` (url)
- `cfpOpen` (boolean)
- `scheduleUrl` (url)
- `sponsors` (array)
  - `name` (string)
  - `tier` (`community|bronze|silver|gold|platinum|partner`)
  - `url` (url)
  - `logoPath` (public path)
- `heroImagePath` (public path)
- `galleryPaths` (public paths array)
- `links` (array)
  - `label` (string)
  - `url` (url)

#### `events.sessionize`
- `sessionize` (object, optional)
  - `enabled` (boolean, default: `false`)
  - `id` (string) — Sessionize event ID
  - `view` (string, default: `GridSmart`)
  - `timezone` (string)
  - `sessionIdToTalk` (map: `{"<sessionId>": "talks/<slug>"}`)

### `talks`
- `title` (string, required)
- `subtitle` (string)
- `summary` (string)
- `talker` (reference: `talkers/<slug>`, required)
- `coTalkers` (references array)
- `event` (reference: `events/<slug>`)
- `location` (reference: `locations/<slug>`)
- `dateTime` (date)
- `durationMinutes` (number)
- `track` (string)
- `room` (string)
- `language` (string)
- `tags` (string array)
- `badges` (array of `{label, color?}`)
- `format` (`talk|workshop|panel|lightning`)
- `slidesPdfPath` (public path)
- `slidesUrl` (url)
- `videoUrl` (url)
- `codeUrl` (url)
- `notesUrl` (url)
- `resources` (array of `{label, url}`)

### `talkers`
- `name` (string, required)
- `slugOverride` (string)
- `title` (string)
- `company` (string)
- `bio` (string)
- `location` (string)
- `pronouns` (string)
- `languages` (string array)
- `tags` (string array)
- `badges` (array of `{label, color?}`)
- `email` (email)
- `social` (object, optional)
- `avatarPath` (public path)
- `featured` (boolean)

### `locations`
- `name` (string, required)
- `shortName` (string)
- `address` (string)
- `postalCode` (string)
- `city` (string)
- `region` (string)
- `country` (string)
- `timezone` (string)
- `coordinates` (`{lat, lng}`)
- `mapsUrl` (url)
- `websiteUrl` (url)
- `photoPaths` (public paths array)
- `accessibility` (string array)

### `organizers`
- `name` (string, required)
- `role` (string)
- `roles` (string array)
- `country` (string)
- `roleBadges` (array of `{label, color?}`)
- `badges` (array of `{label, color?}`)
- `bio` (string)
- `email` (email)
- `social` (object, optional)
- `avatarPath` (public path)
- `featured` (boolean)

### `news`
- `title` (string, required)
- `date` (date, required)
- `summary` (string)
- `kind` (`cta|post`)
- `priority` (number)
- `pinned` (boolean)
- `startAt` (date)
- `endAt` (date)
- `cta` (object)
  - `label` (string)
  - `url` (string)

---

## If you add/change fields

Frontmatter fields are validated. If you change the schema, run:

```sh
npm run astro -- sync
```
