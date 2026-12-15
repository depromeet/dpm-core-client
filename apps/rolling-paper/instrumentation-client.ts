import { init, replayIntegration } from '@sentry/browser';
import { isHTTPError, isTimeoutError } from 'ky';

import { getErrorRoute } from '@/shared/error-route';
import { getClarityPageId } from '@/shared/lib/clarity/page';
import { notifyError } from '@/shared/notify-error';
import { sentryDsn } from '@/shared/sentry';

// 페이지와 API 주소는 버리고, 소스맵을 찾는 번들 주소와 디버그 ID는 같은 경로로 맞춘다.
function getChunkUrl(url?: string) {
	if (!url) {
		return;
	}
	const [path] = url.split(/[?#]/);
	const file = path.startsWith('/') ? location.origin + path : path;
	if (file.startsWith(location.origin + '/_next/static/') && file.endsWith('.js')) {
		return file;
	}
}

function getQueryException(error: unknown, kind: unknown) {
	if (isHTTPError(error)) {
		return { type: 'HTTPError', value: `GET ${error.response.status}` };
	}
	if (isTimeoutError(error)) {
		return { type: 'TimeoutError', value: 'GET timeout' };
	}
	if (kind === 'network') {
		return { type: 'TypeError', value: 'Failed to fetch' };
	}
	return { type: 'Error', value: 'GET failed' };
}

if (sentryDsn) {
	const client = init({
		dsn: sentryDsn,
		dataCollection: {
			userInfo: false,
			cookies: false,
			httpHeaders: false,
			httpBodies: [],
			urlQueryParams: false,
		},
		replaysSessionSampleRate: 0,
		replaysOnErrorSampleRate: 1,
		integrations: [
			replayIntegration({
				maskAllText: true,
				maskAllInputs: true,
				blockAllMedia: true,
				networkCaptureBodies: false,
				beforeAddRecordingEvent(event) {
					// 콘솔 출력과 네트워크 주소에는 편지 내용이나 초대 코드가 포함될 수 있다.
					const { data } = event;
					if (data.tag === 'performanceSpan') {
						return null;
					}
					if (data.tag === 'breadcrumb' && data.payload.category === 'console') {
						return null;
					}
					return event;
				},
			}),
		],
		beforeSend(event, hint) {
			const error = hint.originalException;
			if (event.request) {
				event.request = { url: location.origin };
			}
			event.tags = {
				...event.tags,
				page: getClarityPageId(location.pathname),
				route: getErrorRoute(location.pathname),
			};
			delete event.breadcrumbs;
			delete event.extra;
			if (event.tags.query_api) {
				// 네트워크 예외의 message와 cause에는 요청 URL, 응답 내용이 포함될 수 있다.
				const exception = event.exception?.values?.at(-1);
				if (!exception) {
					return null;
				}
				const summary = getQueryException(error, event.tags.query_failure);
				const frames = exception.stacktrace?.frames?.flatMap((frame) => {
					const filename = getChunkUrl(frame.abs_path ?? frame.filename);
					if (!filename) {
						return [];
					}
					const { lineno, colno, in_app, function: fn } = frame;
					const name = fn && /^[\w$.]{1,60}$/.test(fn) ? fn : '<anonymous>';
					return [{ filename, lineno, colno, in_app, function: name }];
				});
				event.exception = { values: [{ ...summary, stacktrace: { frames } }] };
				if (event.debug_meta?.images) {
					event.debug_meta.images = event.debug_meta.images.flatMap((image) => {
						const file = getChunkUrl(image.code_file);
						return file && image.type === 'sourcemap' ? [{ ...image, code_file: file }] : [];
					});
				}
				delete event.message;
				delete event.transaction;
			} else if (isHTTPError(error) || isTimeoutError(error)) {
				const status = isHTTPError(error) ? error.response.status : 'timeout';
				const exception = event.exception?.values?.[0];
				if (exception) {
					exception.value = `${error.request.method} ${status}`;
				}
			}
			return event;
		},
	});
	client?.on('afterSendEvent', (event, { statusCode }) => {
		if (statusCode && statusCode >= 200 && statusCode < 300) {
			notifyError(event);
		}
	});
}
