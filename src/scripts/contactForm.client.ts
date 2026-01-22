/* Progressive enhancement for static contact forms.
   - Attaches to any form with an id starting with "contact-form-" and a data-mailto="address" attribute.
   - Validates required fields, prevents empty submissions, constructs a mailto: URL and opens it.
   - If opening mail client fails (popup blocked), copies email body to clipboard and shows instructions.
   - Keeps the page static (no network requests).
*/

export {};

function qs<T extends HTMLElement>(s: string, root: ParentNode = document): T | null {
	return root.querySelector(s) as T | null;
}
function encodeMailto(address: string, subject: string, body: string, replyTo?: string) {
	// Some mail clients display '+' literally when query params use application/x-www-form-urlencoded
	// encoding. We explicitly percent-encode spaces as '%20' to ensure the compose window looks clean.
	const parts: string[] = [];
	if (subject) parts.push(`subject=${encodeURIComponent(subject)}`);
	if (replyTo) parts.push(`reply-to=${encodeURIComponent(replyTo)}`);
	if (body) parts.push(`body=${encodeURIComponent(body)}`);
	return `mailto:${address}${parts.length ? `?${parts.join('&')}` : ''}`;
}
function labelForField(form: HTMLFormElement, name: string) {
	const el = form.elements.namedItem(name);
	if (!(el instanceof HTMLElement)) return name;
	const id = (el as HTMLInputElement).id;
	if (!id) return name;
	const label = form.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(id)}"]`);
	return (label?.textContent || name).trim();
}

function getValue(fd: FormData, key: string) {
	const v = fd.get(key);
	if (v === null) return '';
	return String(v).trim();
}

function buildBody(form: HTMLFormElement) {
	const fd = new FormData(form);

	const lines: string[] = [];
	lines.push('Hello securitynative team,');
	lines.push('');

	// A nicer, predictable order for common fields
	const orderedKeys = [
		'name',
		'email',
		'company',
		'country',
		'topic',
		'talkTitle',
		'format',
		'duration',
		'links',
		'message',
		'abstract',
	];

	const seen = new Set<string>();
	for (const key of orderedKeys) {
		if (key === '_gotcha') continue;
		const value = getValue(fd, key);
		if (!value) continue;
		seen.add(key);
		lines.push(`${labelForField(form, key)}: ${value}`);
	}

	// Any other fields (rare), appended afterwards
	for (const [key, value] of fd.entries()) {
		if (key === '_gotcha') continue;
		if (seen.has(key)) continue;
		const v = String(value).trim();
		if (!v) continue;
		lines.push(`${labelForField(form, key)}: ${v}`);
	}

	// Keep a simple footer without signature separators (some clients render them oddly)
	lines.push('');
	lines.push('Sent from the securitynative website');

	return lines.join('\n');
}

function titleCase(s: string) {
	return s
		.split(/[-_\s]+/g)
		.filter(Boolean)
		.map((w) => w.charAt(0).toUpperCase() + w.slice(1))
		.join(' ');
}

function inferSubject(form: HTMLFormElement) {
	const id = form.id?.replace(/^contact-form-/, '') || 'contact';
	const category = titleCase(id);

	// Visitors: use topic (and map it to something pleasant)
	const topic = form.querySelector<HTMLSelectElement>('select[name="topic"]')?.value?.trim();
	const topicLabelMap: Record<string, string> = {
		tickets: 'Tickets',
		schedule: 'Schedule',
		accessibility: 'Accessibility',
		venue: 'Venue',
		other: 'Other',
	};
	const topicLabel = topic ? (topicLabelMap[topic] ?? titleCase(topic)) : '';

	// Speakers: use talk title if present
	const talkTitle = form.querySelector<HTMLInputElement>('input[name="talkTitle"]')?.value?.trim();
	const format = form.querySelector<HTMLSelectElement>('select[name="format"]')?.value?.trim();
	const formatLabel = format ? titleCase(format) : '';

	const parts: string[] = [`Contact Form ${category}`];
	if (topicLabel) parts.push(`${topicLabel} Inquiry`);
	else if (talkTitle) parts.push(`Talk Proposal: ${talkTitle}`);
	else if (formatLabel && category.toLowerCase() === 'speakers') parts.push(`${formatLabel} Proposal`);
	else parts.push('Inquiry');

	return parts.join(' - ');
}

function findForms() {
	return Array.from(document.querySelectorAll<HTMLFormElement>('form[id^="contact-form-"]'));
}
function showStatus(statusEl: HTMLElement, message: string, ok = true) {
	statusEl.innerText = message;
	statusEl.style.color = ok ? 'var(--success, #2da44e)' : 'var(--danger, #ff3b30)';
	statusEl.focus();
}
function validateForm(form: HTMLFormElement) {
	let valid = true;
	const required = Array.from(form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]'));
	for (const el of required) {
		if (!el.value || String(el.value).trim() === '') {
			(el as HTMLElement).setAttribute('aria-invalid', 'true');
			valid = false;
		} else {
			(el as HTMLElement).removeAttribute('aria-invalid');
		}
	}
	return valid;
}
function tryOpenMailto(href: string) {
	const win = window.open(href, '_blank');
	return Boolean(win);
}
async function copyToClipboard(text: string) {
	if (navigator.clipboard && navigator.clipboard.writeText) {
		await navigator.clipboard.writeText(text);
		return true;
	}
	return false;
}
function initForm(form: HTMLFormElement) {
	const statusId = 'contact-form-status';
	let statusEl = qs<HTMLElement>(`#${statusId}`, form.parentElement ?? document);
	if (!statusEl) {
		statusEl = document.createElement('div');
		statusEl.id = statusId;
		statusEl.setAttribute('role', 'status');
		statusEl.setAttribute('aria-live', 'polite');
		statusEl.tabIndex = -1;
		form.parentElement?.insertBefore(statusEl, form.nextSibling ?? null);
	}

	// If the honeypot is filled, assume bot/spam and show an immediate error.
	const gotchaEl = form.querySelector<HTMLInputElement>('input[name="_gotcha"]');
	if (gotchaEl) {
		const onGotcha = () => {
			if ((gotchaEl.value || '').trim().length === 0) return;
			showStatus(statusEl!, 'Submission rejected.', false);
		};
		gotchaEl.addEventListener('input', onGotcha);
		gotchaEl.addEventListener('change', onGotcha);
	}
	const submitBtn = form.querySelector<HTMLButtonElement | HTMLInputElement>('button[type="submit"], input[type="submit"]');
	const originalSubmitLabel = submitBtn
		? (submitBtn instanceof HTMLButtonElement ? submitBtn.textContent ?? '' : submitBtn.value)
		: '';
	form.addEventListener('submit', async (ev) => {
		ev.preventDefault();
		statusEl!.innerText = '';
		if (submitBtn) {
			submitBtn.setAttribute('disabled', 'true');
			if (submitBtn instanceof HTMLButtonElement) submitBtn.textContent = 'Preparing email…';
			else submitBtn.value = 'Preparing email…';
		}
		const gotcha = (form.querySelector<HTMLInputElement>('input[name="_gotcha"]')?.value || '').trim();
		if (gotcha) {
			showStatus(statusEl!, 'Submission rejected.', false);
			return;
		}
		if (!validateForm(form)) {
			showStatus(statusEl!, 'Please fill the required fields.', false);
			if (submitBtn) {
				submitBtn.removeAttribute('disabled');
				if (submitBtn instanceof HTMLButtonElement) submitBtn.textContent = originalSubmitLabel;
				else submitBtn.value = originalSubmitLabel;
			}
			return;
		}
		const mailto = form.getAttribute('data-mailto') || '';
		if (!mailto) {
			showStatus(statusEl!, 'No mail address configured for this form.', false);
			return;
		}
		const fallbackSubject = inferSubject(form);
		const subjectEl = form.querySelector<HTMLInputElement>('[name="_subject"], [name="subject"]');
		const subject = (subjectEl?.value || fallbackSubject).trim();
		const body = buildBody(form);
		const replyTo = form.querySelector<HTMLInputElement>('[name="email"]')?.value || undefined;
		const href = encodeMailto(mailto, subject, body, replyTo);
		if (tryOpenMailto(href)) {
			showStatus(statusEl!, 'Opening your mail client…');
		} else {
			const copied = await copyToClipboard(`To: ${mailto}\nSubject: ${subject}\n\n${body}`);
			if (copied) {
				showStatus(
					statusEl!,
					'Unable to open mail client; the message has been copied to your clipboard. Please paste it into your email client and send to ' +
						mailto +
						'.',
					false,
				);
			} else {
				showStatus(statusEl!, 'Unable to open mail client. Please send an email to ' + mailto + ' with your details.');
				const link = document.createElement('a');
				link.href = href;
				link.innerText = 'Open mail client (fallback)';
				link.className = 'sn-ctaSecondary';
				statusEl!.appendChild(document.createElement('br'));
				statusEl!.appendChild(link);
			}
		}
		if (submitBtn) {
			submitBtn.removeAttribute('disabled');
			if (submitBtn instanceof HTMLButtonElement) submitBtn.textContent = originalSubmitLabel;
			else submitBtn.value = originalSubmitLabel;
		}
	});
}
function initContactForms() {
	const forms = findForms();
	for (const form of forms) {
		initForm(form);
	}
}
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', initContactForms, { once: true });
} else {
	initContactForms();
}
