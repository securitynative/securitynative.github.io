// Progressive enhancement for FilterList.astro
// Finds any .sn-filter blocks and filters contained .sn-card elements based on the search input.

export {};

type Item = {
	title?: string;
	eyebrow?: string;
	description?: string;
	tags?: string[];
};

function normalize(s: unknown) {
	return String(s ?? '').toLowerCase();
}

function initFilter(root: HTMLElement) {
	const inputEl = root.querySelector<HTMLInputElement>('input.sn-filterInput');
	if (!inputEl) return;
	const input = inputEl;
	const gridEl = root.querySelector<HTMLElement>('.sn-filterGrid');
	if (!gridEl) return;
	const grid = gridEl;
	const emptyEl = root.querySelector<HTMLElement>('.sn-filterEmpty');
	if (!emptyEl) return;
	const empty = emptyEl;
	const raw = root.getAttribute('data-items');
	if (!raw) return;

	let dataItems: Item[] = [];
	try {
		dataItems = JSON.parse(raw) as Item[];
	} catch {
		dataItems = [];
	}

	const cards = Array.from(grid.querySelectorAll<HTMLElement>('.sn-card'));

	function apply() {
		const q = normalize(input.value).trim();
		let visible = 0;
		cards.forEach((card, idx) => {
			const item = dataItems[idx];
			const haystack = [item?.title, item?.eyebrow, item?.description, ...(item?.tags ?? [])].map(normalize).join(' ');
			const ok = q.length === 0 || haystack.includes(q);
			card.style.display = ok ? '' : 'none';
			if (ok) visible++;
		});
		empty.hidden = visible !== 0;
	}

	input.addEventListener('input', apply);
	apply();
}

function initFilterLists() {
	const filters = Array.from(document.querySelectorAll<HTMLElement>('.sn-filter[data-items]'));
	for (const root of filters) {
		initFilter(root);
	}
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initFilterLists, { once: true });
} else {
	initFilterLists();
}
