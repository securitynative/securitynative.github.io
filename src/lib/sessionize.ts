export type SessionizeGridSmart = Array<{
	date: string;
	isDefault: boolean;
	rooms: Array<{
		id: number;
		name: string;
		sessions: Array<{
			id: string;
			title: string;
			description?: string | null;
			startsAt: string;
			endsAt: string;
			isServiceSession?: boolean;
			isPlenumSession?: boolean;
			speakers?: Array<{ id: string; name: string }>;
			roomId?: number;
			room?: string;
			liveUrl?: string | null;
			recordingUrl?: string | null;
			status?: string | null;
		}>;
		// GridSmart also contains timeSlots, but we don’t need it for a simple agenda render.
	}>;
}>;

export type SessionizeAgendaItem = {
	id: string;
	title: string;
	description?: string | null;
	startsAt: string;
	endsAt: string;
	room: string;
	speakers: string[];
};

export function sessionizeGridUrl(id: string, view: string = 'GridSmart') {
	return `https://sessionize.com/api/v2/${encodeURIComponent(id)}/view/${encodeURIComponent(view)}`;
}

export function flattenGridSmart(grid: SessionizeGridSmart): SessionizeAgendaItem[] {
	const items: SessionizeAgendaItem[] = [];
	for (const day of grid ?? []) {
		for (const room of day.rooms ?? []) {
			for (const s of room.sessions ?? []) {
				items.push({
					id: String(s.id),
					title: s.title,
					description: s.description ?? null,
					startsAt: s.startsAt,
					endsAt: s.endsAt,
					room: room.name ?? s.room ?? 'Room',
					speakers: (s.speakers ?? []).map((sp) => sp.name).filter(Boolean),
				});
			}
		}
	}
	items.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
	return items;
}

export function formatTimeHHMM(iso: string, timeZone?: string) {
	try {
		const d = new Date(iso);
		// Use browser’s locale but force 2-digit time.
		return new Intl.DateTimeFormat(undefined, {
			hour: '2-digit',
			minute: '2-digit',
			hour12: false,
			timeZone,
		}).format(d);
	} catch {
		return '';
	}
}

export function formatDateLabel(iso: string, timeZone?: string) {
	try {
		const d = new Date(iso);
		return new Intl.DateTimeFormat(undefined, {
			weekday: 'short',
			year: 'numeric',
			month: 'short',
			day: '2-digit',
			timeZone,
		}).format(d);
	} catch {
		return '';
	}
}
