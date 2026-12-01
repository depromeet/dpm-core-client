import ky from 'ky';
import { z } from 'zod';

import { env } from '@/shared/config';

let accessToken: string | undefined;
let refreshPromise: Promise<string | undefined> | undefined;

const apiUrl = new URL(env.NEXT_PUBLIC_API_BASE_URL);
const refreshResponseSchema = z.object({ accessToken: z.string().min(1) });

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

			const parsed = refreshResponseSchema.safeParse(data);
			if (parsed.success) {
				accessToken = parsed.data.accessToken;
				return accessToken;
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
