export type EventComputedStatus = 'upcoming' | 'past' | 'ongoing';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'blue';

export function getEventStatus(
	params: { dateStart: Date; dateEnd?: Date },
	now: Date = new Date(),
): EventComputedStatus {
	const start = params.dateStart;
	const end = params.dateEnd ?? params.dateStart;
	if (now < start) return 'upcoming';
	if (now > end) return 'past';
	return 'ongoing';
}

export function statusVariant(status: EventComputedStatus): BadgeVariant {
	switch (status) {
		case 'upcoming':
			return 'info';
		case 'ongoing':
			return 'success';
		case 'past':
		default:
			return 'neutral';
	}
}
