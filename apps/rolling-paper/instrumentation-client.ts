import { init, replayIntegration } from '@sentry/browser';
import { isHTTPError, isTimeoutError } from 'ky';

import { getErrorRoute } from '@/shared/error-route';
import { getClarityPageId } from '@/shared/lib/clarity/page';
import { notifyError } from '@/shared/notify-error';
import { sentryDsn } from '@/shared/sentry';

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
			if (isHTTPError(error) || isTimeoutError(error)) {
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
