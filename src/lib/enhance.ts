export function attachCarousels(root: Document | HTMLElement = document) {
	const carousels = root.querySelectorAll<HTMLElement>('[data-sn-carousel]');
	carousels.forEach((c) => {
		const json = c.querySelector<HTMLScriptElement>('script[data-photos]');
		const img = c.querySelector<HTMLImageElement>('.sn-carouselImg');
		if (!json || !img) return;

		let photos: string[] = [];
		try {
			photos = JSON.parse(json.textContent || '[]');
		} catch {
			photos = [];
		}
		if (!Array.isArray(photos) || photos.length === 0) return;

		const dots = Array.from(c.querySelectorAll<HTMLButtonElement>('.sn-carouselDot'));
		let i = 0;

		const set = (next: number) => {
			i = (next + photos.length) % photos.length;
			img.src = photos[i] ?? img.src;
			img.alt = `Event photo ${i + 1}`;
			dots.forEach((d, idx) => d.classList.toggle('is-active', idx === i));
		};

		c.querySelector<HTMLButtonElement>('[data-prev]')?.addEventListener('click', () => set(i - 1));
		c.querySelector<HTMLButtonElement>('[data-next]')?.addEventListener('click', () => set(i + 1));
		dots.forEach((d) => d.addEventListener('click', () => set(Number(d.dataset.i ?? '0'))));

		set(0);
	});
}

export function attachCountUps(root: Document | HTMLElement = document) {
	const els = root.querySelectorAll<HTMLElement>('[data-sn-countup]');
	const reduceMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

	els.forEach((el) => {
		const target = Number(el.getAttribute('data-target') || '0');
		if (!Number.isFinite(target)) return;

		if (reduceMotion || target <= 0) {
			el.textContent = String(Math.max(0, Math.floor(target)));
			return;
		}

		const durationMs = 900;
		const start = performance.now();
		const from = 0;

		const tick = (t: number) => {
			const p = Math.min(1, (t - start) / durationMs);
			const eased = 1 - Math.pow(1 - p, 3);
			const value = Math.round(from + (target - from) * eased);
			el.textContent = String(value);
			if (p < 1) requestAnimationFrame(tick);
		};

		requestAnimationFrame(tick);
	});
}
