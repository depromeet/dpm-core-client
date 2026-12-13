import { setTimeout as delay } from 'node:timers/promises';
import { z } from 'zod';

import { env } from '@/shared/config';
import { ms } from '@/shared/utils/ms';

const project = 'https://sentry.io/api/0/projects/a3ba812c4379/dpm-rolling-paper';
const frame = z.object({
	filename: z.string().nullish(),
	function: z.string().nullish(),
	lineNo: z.number().int().positive().nullish(),
	colNo: z.number().int().nonnegative().nullish(),
	inApp: z.boolean().nullish(),
});

const exception = z.object({
	type: z.string().nullish(),
	value: z.string().nullish(),
	stacktrace: z.object({ frames: z.array(frame) }).nullish(),
});

const eventSchema = z.object({
	eventID: z.string(),
	tags: z.array(z.object({ key: z.string(), value: z.string() })),
	entries: z.array(z.object({ type: z.string(), data: z.unknown() })),
});

const exceptionData = z.object({ values: z.array(exception) });
export type ClientException = z.infer<typeof exception>;

export async function getClientError(eventId: string) {
	const token = env.SENTRY_EVENT_READ_TOKEN;
	if (!token) {
		return null;
	}

	// SDK 전송 직후에는 아직 이벤트 조회가 되지 않을 수 있다.
	for (const wait of [0, 1000, 3000]) {
		if (wait) {
			await delay(wait);
		}
		const response = await fetch(`${project}/events/${eventId}/`, {
			headers: { Authorization: `Bearer ${token}` },
			cache: 'no-store',
			redirect: 'error',
			signal: AbortSignal.timeout(ms.seconds(2)),
		});
		if (response.status === 404) {
			continue;
		}
		if (!response.ok) {
			return null;
		}

		const { data: event } = eventSchema.safeParse(await response.json());
		if (!event || event.eventID !== eventId) {
			return null;
		}
		const tags = Object.fromEntries(event.tags.map(({ key, value }) => [key, value]));
		if (tags.environment !== 'production' || tags.digest) {
			return null;
		}

		const entry = event.entries.find(({ type }) => type === 'exception');
		const { data } = exceptionData.safeParse(entry?.data);
		const error = data?.values.at(-1);
		return error ? { error, route: tags.route } : null;
	}
	return null;
}
