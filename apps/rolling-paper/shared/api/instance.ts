import ky from 'ky';

import { env } from '@/shared/config';

let accessToken: string | undefined;
let refreshPromise: Promise<string | undefined> | undefined;

const apiUrl = new URL(env.NEXT_PUBLIC_API_BASE_URL);

export function setAccessToken(token: string | undefined) {
	if (typeof window !== 'undefined') {
		accessToken = token;
		refreshPromise = undefined;
	}
}

function refreshAccessToken(): Promise<string | undefined> {
	if (refreshPromise) {
		return refreshPromise;
	}

	const pending: Promise<string | undefined> = fetch('/api/auth/refresh', { method: 'POST' })
		.then(async (response) => {
			const data: unknown = response.ok ? await response.json() : undefined;
			if (refreshPromise !== pending) {
				return accessToken;
			}

			if (response.status === 401) {
				accessToken = undefined;
			}
			const hasAccessTokenField =
				data !== null && typeof data === 'object' && 'accessToken' in data;
			const receivedAccessToken = hasAccessTokenField ? data.accessToken : undefined;
			const hasNonEmptyAccessToken =
				typeof receivedAccessToken === 'string' && receivedAccessToken.length > 0;

			if (hasNonEmptyAccessToken) {
				accessToken = receivedAccessToken;
				return receivedAccessToken;
			}
		})
		.catch(() => undefined)
		.finally(() => {
			if (refreshPromise === pending) {
				refreshPromise = undefined;
			}
		});

	refreshPromise = pending;
	return pending;
}

export const api = ky.create({
	prefixUrl: apiUrl,
	timeout: 10_000,
	retry: {
		limit: 1,
		shouldRetry: () => false, // 일반 재시도는 TanStack Query가 담당
	},
	hooks: {
		beforeRequest: [
			(request) => {
				if (accessToken) {
					request.headers.set('Authorization', `Bearer ${accessToken}`);
				}
			},
		],
		afterResponse: [
			async (request, _options, response, { retryCount }) => {
				if (
					typeof window === 'undefined' ||
					response.status !== 401 ||
					retryCount > 0 ||
					request.signal.aborted
				) {
					return;
				}

				const hasNewerToken =
					accessToken && request.headers.get('Authorization') !== `Bearer ${accessToken}`;
				const token = hasNewerToken ? accessToken : await refreshAccessToken();
				if (token && !request.signal.aborted) {
					return ky.retry({ delay: 0 });
				}
			},
		],
	},
});
