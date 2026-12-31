import { captureException } from '@sentry/browser';
import { isCancelledError, QueryCache, type QueryKey } from '@tanstack/react-query';
import { isHTTPError, isTimeoutError } from 'ky';

import { isTransientQueryError } from '@/shared/api/query-error';
import { sentryDsn } from '@/shared/sentry';
import { parseDPMAppUserAgent } from '@/shared/webview/browser';

// 키에는 회원 번호와 초대 코드가 포함되므로 조회 이름만 반환한다.
function getQueryName([scope, resource, action, detail]: QueryKey) {
	if (scope !== 'rolling-paper') {
		return;
	}
	switch (resource) {
		case 'event':
			return 'event';
		case 'my-info':
			return 'myInfo';
		case 'recipients':
			return 'recipients';
		case 'me':
			return action === 'received' || action === 'sent' ? action : undefined;
		case 'members':
			return detail === 'rolling-papers' ? 'memberRollingPapers' : undefined;
		case 'invites':
			if (detail === 'preview') {
				return 'invitationPreview';
			}
			return detail === 'rolling-papers' ? 'inviteRollingPapers' : undefined;
	}
}

function getBrowser(ua: string) {
	if (parseDPMAppUserAgent(ua).isApp) {
		return 'dpm-app';
	}
	if (/kakaotalk/i.test(ua)) {
		return 'kakaotalk';
	}
	if (/Chrome|CriOS/i.test(ua)) {
		return 'chrome';
	}
	return /Safari/i.test(ua) ? 'safari' : 'other';
}

function getPlatform(ua: string) {
	if (/android/i.test(ua)) {
		return 'android';
	}
	return /iPhone|iPad|iPod/i.test(ua) ? 'ios' : 'other';
}

function getFailureKind(error: Error) {
	if (isTimeoutError(error)) {
		return 'timeout';
	}
	if (isHTTPError(error)) {
		return 'http';
	}
	return isTransientQueryError(error) ? 'network' : 'unexpected';
}

export function createQueryCache() {
	if (typeof window === 'undefined' || !sentryDsn) {
		return new QueryCache();
	}

	const startedAt = new WeakMap<object, number>();
	const cache = new QueryCache({
		onError(error, query) {
			const api = getQueryName(query.queryKey);
			if (
				!api ||
				!(error instanceof Error) ||
				isCancelledError(error) ||
				error.name === 'AbortError'
			) {
				return;
			}
			if (isHTTPError(error) && [400, 401, 403, 404].includes(error.response.status)) {
				return;
			}

			const ua = navigator.userAgent;
			const start = startedAt.get(query);
			// 전역 오류 화면으로 전파돼도 SDK가 동일한 예외 객체는 한 번만 수집한다.
			captureException(error, {
				tags: {
					query_api: api,
					query_method: 'GET',
					query_failure: getFailureKind(error),
					query_browser: getBrowser(ua),
					query_os: getPlatform(ua),
					query_online: String(navigator.onLine),
					query_visibility: document.visibilityState,
					query_cached: String(query.state.data !== undefined),
					query_retries: String(query.state.fetchFailureCount - 1),
					query_duration_ms:
						start === undefined ? undefined : String(Math.round(performance.now() - start)),
				},
			});
		},
	});

	// 최초 요청부터 마지막 재시도까지 대기 시간을 포함한다.
	cache.subscribe((event) => {
		if (event.type === 'updated' && event.action.type === 'fetch') {
			startedAt.set(event.query, performance.now());
		}
	});
	return cache;
}
