import { isHTTPError, isTimeoutError } from 'ky';

export function getApiErrorStatus(error: unknown): number | null {
	return isHTTPError(error) ? error.response.status : null;
}

export function isSessionError(error: unknown): boolean {
	const status = getApiErrorStatus(error);
	if (status === 401 || status === 403) {
		return true;
	}

	return (
		(isHTTPError(error) || isTimeoutError(error)) &&
		new URL(error.request.url).pathname === '/api/auth/refresh'
	);
}
