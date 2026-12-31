import { isHTTPError, isTimeoutError } from 'ky';

export function isTransientQueryError(error: unknown) {
	if (isHTTPError(error)) {
		return [502, 503, 504].includes(error.response.status);
	}

	if (isTimeoutError(error)) {
		return true;
	}

	// 브라우저별 fetch 오류만 재시도하고, 코드에서 발생한 TypeError는 제외한다.
	return (
		error instanceof TypeError &&
		/^(Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?|fetch failed)( \([^)]+\))?$/.test(
			error.message,
		)
	);
}

export function retryQuery(failureCount: number, error: unknown) {
	return failureCount === 0 && isTransientQueryError(error);
}
