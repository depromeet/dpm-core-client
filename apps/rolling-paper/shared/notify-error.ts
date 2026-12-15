import type { Event } from '@sentry/browser';

import { ms } from './utils/ms';

const alertTimes = new Map<string, number>();

export async function notifyError(event: Event) {
	const exception = event.exception?.values?.[0];
	if (!exception || !event.event_id) {
		return;
	}

	const frame = exception.stacktrace?.frames?.at(-1);
	const key = [
		event.tags?.page,
		event.tags?.query_api,
		event.tags?.digest,
		exception.type,
		exception.value,
		frame?.filename,
		frame?.lineno,
		frame?.colno,
	].join('|');
	const now = Date.now();
	for (const [id, timestamp] of alertTimes) {
		if (now - timestamp >= ms.minutes(5)) {
			alertTimes.delete(id);
		}
	}
	if (alertTimes.has(key) || alertTimes.size >= 100) {
		return;
	}
	alertTimes.set(key, now);

	const response = await fetch('/api/error-alert', {
		method: 'POST',
		headers: { 'x-sentry-event-id': event.event_id },
		keepalive: true,
	}).catch(() => null);

	if (!response?.ok && alertTimes.get(key) === now) {
		alertTimes.delete(key);
	}
}
