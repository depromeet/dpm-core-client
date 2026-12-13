import type { NextRequest } from 'next/server';

import { env } from '@/shared/config';
import { ms } from '@/shared/utils/ms';

import { formatClientError } from './error-message';
import { getClientError } from './sentry-event';

const sentryIssues = 'https://a3ba812c4379.sentry.io/issues/?project=4512593870258176';

interface AlertAttempt {
	eventId: string | null;
	startedAt: number;
	result: Promise<boolean>;
}

let attempts: AlertAttempt[] = [];

export async function POST(request: NextRequest) {
	const webhook = env.DISCORD_WEBHOOK_URL;
	if (env.NODE_ENV !== 'production' || env.VERCEL_ENV !== 'production' || !webhook) {
		return new Response(null, { status: 404 });
	}
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new Response(null, { status: 403 });
	}

	const eventId = request.headers.get('x-sentry-event-id');
	if (!eventId || !/^[a-f0-9]{32}$/.test(eventId)) {
		return new Response(null, { status: 400 });
	}

	const now = Date.now();
	attempts = attempts.filter(({ startedAt }) => now - startedAt < ms.minutes(1));

	let attempt = attempts.find((item) => item.eventId === eventId);
	if (!attempt) {
		if (attempts.length >= 5) {
			return new Response(null, { status: 429 });
		}
		attempt = {
			eventId,
			startedAt: now,
			result: sendAlert(webhook, eventId).catch(() => false),
		};
		attempts.push(attempt);
	}

	if (!(await attempt.result)) {
		// 실패도 분당 전송 횟수에 포함하되, 같은 이벤트의 재전송은 허용한다.
		attempt.eventId = null;
		return new Response(null, { status: 502 });
	}
	return new Response(null, { status: 204 });
}

async function sendAlert(webhook: string, eventId: string) {
	const details = await getClientError(eventId).catch(() => null);
	const content = [
		'🚨 **롤링페이퍼 운영 환경에서 오류가 발생했습니다.**',
		...(details ? [formatClientError(details.error, details.route)] : []),
		`🔗 [Sentry에서 오류 확인하기](<${sentryIssues}&query=${eventId}>)`,
	].join('\n\n');

	const response = await fetch(webhook, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			content,
			allowed_mentions: { parse: [] },
		}),
		redirect: 'error',
		signal: AbortSignal.timeout(ms.seconds(3)),
	});

	return response.ok;
}
