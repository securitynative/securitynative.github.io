import { flattenGridSmart, formatDateLabel, formatTimeHHMM, type SessionizeGridSmart } from './sessionize';

function truncate(s: string, maxLen: number) {
	const t = s.trim();
	if (t.length <= maxLen) return t;
	return `${t.slice(0, Math.max(0, maxLen - 1)).trimEnd()}…`;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}) {
	const node = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
	return node;
}

function renderItems(container: Element, items: ReturnType<typeof flattenGridSmart>, timeZone: string | undefined, talkUrlBySessionId?: Record<string, string>) {
	const target = container.querySelector<HTMLElement>('.sn-sessionize');
	const status = container.querySelector<HTMLElement>('.sn-muted');
	if (!target) return;
	const setStatus = (msg: string) => {
		if (status) status.textContent = msg;
	};

	// Group by day label, then sort by time.
	const byDay = new Map<string, typeof items>();
	for (const it of items) {
		const dayKey = formatDateLabel(it.startsAt, timeZone);
		const arr = byDay.get(dayKey) ?? [];
		arr.push(it);
		byDay.set(dayKey, arr);
	}

	target.innerHTML = '';
	if (items.length === 0) {
		target.hidden = true;
		setStatus('Agenda is not available yet.');
		return;
	}
	setStatus('');
	target.hidden = false;

	for (const [dayLabel, dayItems] of byDay.entries()) {
		dayItems.sort((a, b) => a.startsAt.localeCompare(b.startsAt));

		const day = el('section', { class: 'sn-sessionizeDay' });
		const dayHeader = el('div', { class: 'sn-sessionizeDayHeader' });
		const dayTitle = el('h3', { class: 'sn-sessionizeDayTitle' });
		dayTitle.textContent = dayLabel;
		dayHeader.append(dayTitle);
		day.append(dayHeader);

		const list = el('div', { class: 'sn-sessionizeTimeline' });
		// Group sessions by identical time window (concurrent sessions share a row).
		const groups = new Map<string, typeof dayItems>();
		for (const it of dayItems) {
			const key = `${it.startsAt}|${it.endsAt}`;
			const arr = groups.get(key) ?? [];
			arr.push(it);
			groups.set(key, arr);
		}

		const orderedGroups = Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
		for (const [key, groupItems] of orderedGroups) {
			const [startsAt, endsAt] = key.split('|');
			const item = el('article', { class: 'sn-sessionizeItem' });
			const rail = el('div', { class: 'sn-sessionizeRail', 'aria-hidden': 'true' });
			const timeBadge = el('div', { class: 'sn-sessionizeTimeBadge' });
			const time = el('div', { class: 'sn-sessionizeTime' });
			const start = startsAt ? formatTimeHHMM(startsAt, timeZone) : '';
			const end = endsAt ? formatTimeHHMM(endsAt, timeZone) : '';
			time.textContent = start && end ? `${start}–${end}` : '';
			timeBadge.append(time);
			rail.append(timeBadge);
			item.append(rail);

			const concurrent = el('div', { class: 'sn-sessionizeConcurrent' });
			// Stable ordering within the row: by room, then title.
			groupItems.sort((a, b) => `${a.room}|${a.title}`.localeCompare(`${b.room}|${b.title}`));
			for (const it of groupItems) {
				const body = el('div', { class: 'sn-sessionizeBody' });

				const eyebrowParts: string[] = [];
				if (it.speakers.length) eyebrowParts.push(it.speakers.join(', '));
				if (it.room) eyebrowParts.push(it.room);
				if (eyebrowParts.length) {
					const eyebrow = el('div', { class: 'sn-sessionizeEyebrow' });
					eyebrow.textContent = eyebrowParts.join(' · ');
					body.append(eyebrow);
				}

				const title = el('div', { class: 'sn-sessionizeTitle' });
				const maybeUrl = talkUrlBySessionId?.[it.id];
				if (maybeUrl) {
					const a = el('a', { href: maybeUrl, class: 'sn-sessionizeTitleLink' });
					a.textContent = it.title;
					title.append(a);
				} else {
					title.textContent = it.title;
				}
				body.append(title);

				if (it.description) {
					const desc = el('p', { class: 'sn-sessionizeDesc' });
					desc.textContent = truncate(it.description, 180);
					body.append(desc);
				}

				concurrent.append(body);
			}

			item.append(concurrent);
			list.append(item);
		}

		day.append(list);
		target.append(day);
	}
}

export function renderSessionizeAgendaFromJson(container: Element, embeddedJson: unknown, talkUrlBySessionId?: Record<string, string>) {
	const timeZone = container.getAttribute('data-timezone') || undefined;
	try {
		const json = embeddedJson as SessionizeGridSmart;
		const items = flattenGridSmart(json);
		renderItems(container, items, timeZone, talkUrlBySessionId);
	} catch (e) {
		console.error(e);
		const target = container.querySelector<HTMLElement>('.sn-sessionize');
		const status = container.querySelector<HTMLElement>('.sn-muted');
		if (target) {
			target.innerHTML = '';
			target.hidden = true;
		}
		if (status) status.textContent = 'Could not render agenda.';
	}
}

export async function renderSessionizeAgenda(container: Element, talkUrlBySessionId?: Record<string, string>) {
	const url = container.getAttribute('data-sessionize-url');
	const timeZone = container.getAttribute('data-timezone') || undefined;
	const target = container.querySelector<HTMLElement>('.sn-sessionize');
	const status = container.querySelector<HTMLElement>('.sn-muted');
	if (!url || !target) return;

	const setStatus = (msg: string) => {
		if (status) status.textContent = msg;
	};

	try {
		target.hidden = true;
		setStatus('Loading agenda…');

		const res = await fetch(url, { headers: { Accept: 'application/json' } });
		if (!res.ok) {
			let extra = '';
			try {
				extra = await res.text();
			} catch {
				// ignore
			}
			throw new Error(`Agenda fetch failed (${res.status})${extra ? `: ${extra}` : ''}`);
		}

		const json = (await res.json()) as SessionizeGridSmart;
		const items = flattenGridSmart(json);
		renderItems(container, items, timeZone, talkUrlBySessionId);
	} catch (e) {
		console.error(e);
		target.innerHTML = '';
		target.hidden = true;
		setStatus('Could not load agenda right now.');

		const details = e instanceof Error ? e.message : String(e);
		const hint =
			details.includes('Failed to fetch') || details.toLowerCase().includes('cors')
				? '\n\nNote: This can happen if the Sessionize API is blocked by CORS in the browser. In that case, use a same-origin proxy endpoint (SSR) or generate static JSON.'
				: '';

		const pre = el('pre');
		pre.style.marginTop = '10px';
		pre.style.whiteSpace = 'pre-wrap';
		pre.style.color = 'rgba(210, 225, 245, 0.75)';
		pre.textContent = `${details}${hint}`;
		target.append(pre);
	}
}
