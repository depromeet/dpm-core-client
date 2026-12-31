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

// 외부 이벤트의 태그는 허용한 값만 Discord 메시지에 표시한다.
const diagnosticsSchema = z.object({
	query_api: z.enum([
		'event',
		'myInfo',
		'received',
		'sent',
		'recipients',
		'memberRollingPapers',
		'inviteRollingPapers',
		'invitationPreview',
	]),
	query_method: z.literal('GET'),
	query_failure: z.enum(['network', 'timeout', 'http', 'unexpected']),
	query_browser: z.enum(['dpm-app', 'kakaotalk', 'chrome', 'safari', 'other']),
	query_os: z.enum(['ios', 'android', 'other']),
	query_online: z.enum(['true', 'false']),
	query_visibility: z.enum(['visible', 'hidden']),
	query_cached: z.enum(['true', 'false']),
	query_retries: z.string().regex(/^\d{1,2}$/),
	query_duration_ms: z.string().regex(/^\d{1,9}$/),
});
export type QueryDiagnostics = z.infer<typeof diagnosticsSchema>;

const exceptionData = z.object({ values: z.array(exception) });
export type ClientException = z.infer<typeof exception>;

// SDK 전송 직후에는 Sentry 색인이 끝나지 않아 404가 올 수 있다.
const retryDelays = [0, 1, 3, 6, 10, 15];

export async function getClientError(eventId: string) {
	let attempts = 0;
	function warn(reason: string, status?: number) {
		console.warn('[error-alert] Sentry event', { eventId, reason, attempts, status });
		return null;
	}

	const token = env.SENTRY_EVENT_READ_TOKEN;
	if (!token) {
		return warn('missing_token');
	}

	try {
		for (const seconds of retryDelays) {
			if (seconds) {
				await delay(ms.seconds(seconds));
			}
			attempts++;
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
				return warn('http_error', response.status);
			}

			const { data: event } = eventSchema.safeParse(await response.json());
			if (!event || event.eventID !== eventId) {
				return warn(event ? 'event_id_mismatch' : 'invalid_event');
			}
			const tags = Object.fromEntries(event.tags.map(({ key, value }) => [key, value]));
			if (tags.environment !== 'production' || tags.digest) {
				return warn(tags.digest ? 'server_digest' : 'non_production');
			}

			const entry = event.entries.find(({ type }) => type === 'exception');
			const { data } = exceptionData.safeParse(entry?.data);
			const error = data?.values.at(-1);
			if (!error || (!error.type && !error.value && !error.stacktrace?.frames.length)) {
				return warn(entry ? 'invalid_exception' : 'missing_exception');
			}
			if (!error.stacktrace?.frames.length) {
				warn('missing_frames');
			}
			const { data: diagnostics } = diagnosticsSchema.safeParse(tags);
			return { error, route: tags.route, diagnostics };
		}
		return warn('not_found', 404);
	} catch (error) {
		if (error instanceof SyntaxError) {
			return warn('invalid_json');
		}
		return warn(
			error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'network_error',
		);
	}
}
