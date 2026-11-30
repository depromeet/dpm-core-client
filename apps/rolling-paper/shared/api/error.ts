import { isHTTPError, isTimeoutError } from 'ky';

export interface ApiError {
	status: number | null;
	code: string;
	message: string;
}

export async function toApiError(error: unknown): Promise<ApiError> {
	if (isHTTPError(error)) {
		const status = error.response.status;
		const body: unknown = await error.response.json().catch(() => undefined);
		const parsed = body !== null && typeof body === 'object' ? body : {};
		const code =
			'code' in parsed && typeof parsed.code === 'string' ? parsed.code : `HTTP_${status}`;
		const message =
			'message' in parsed && typeof parsed.message === 'string'
				? parsed.message
				: '요청을 처리하지 못했어요.';

		return { status, code, message };
	}

	if (isTimeoutError(error)) {
		return {
			status: null,
			code: 'TIMEOUT',
			message: '응답이 지연되고 있어요. 잠시 후 다시 시도해 주세요.',
		};
	}

	return { status: null, code: 'UNKNOWN', message: '알 수 없는 오류가 발생했어요.' };
}
