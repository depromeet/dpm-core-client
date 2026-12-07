import ky from 'ky';

import { env } from '@/shared/config';

import { ms } from '../utils';

const isBrowser = typeof window !== 'undefined';
const baseUrl = isBrowser ? '/api' : new URL(env.NEXT_PUBLIC_API_BASE_URL);
let refreshRequest: Promise<Response> | undefined;

export const api = ky.create({
	prefixUrl: baseUrl,
	timeout: ms.seconds(10),
	retry: isBrowser ? { limit: 1, shouldRetry: () => false } : 0,
	hooks: {
		beforeRequest: [
			(request, { context }) => {
				const { accessToken } = context;
				if (!isBrowser && typeof accessToken === 'string' && accessToken) {
					request.headers.set('Authorization', `Bearer ${accessToken}`);
				}
			},
		],
		afterResponse: [
			async (request, _options, response, { retryCount }) => {
				if (!isBrowser || response.status !== 401 || retryCount > 0) {
					return;
				}
				if (new URL(request.url).pathname === '/api/auth/refresh') {
					return;
				}

				refreshRequest ??= api.post('auth/refresh').finally(() => {
					refreshRequest = undefined;
				});
				await refreshRequest;
				return ky.retry({ delay: 0 });
			},
		],
	},
});

export interface BaseResponse<T> {
	status: string;
	message: string;
	code: string;
	data: T;
}
