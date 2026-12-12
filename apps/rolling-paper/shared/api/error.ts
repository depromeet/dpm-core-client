import { isHTTPError, isTimeoutError } from 'ky';
import { z } from 'zod';

const errorBodySchema = z.object({
	code: z.string().optional().catch(undefined),
	message: z.string().optional().catch(undefined),
});

interface ApiError {
	status: number | null;
	code: string;
	message: string;
}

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

export async function toApiError(
	error: unknown,
	fallbackMessage = '요청을 처리하지 못했어요.',
): Promise<ApiError> {
	if (isHTTPError(error)) {
		const status = error.response.status;
		const body: unknown = await error.response.json().catch(() => undefined);
		const { data } = errorBodySchema.safeParse(body);
		const code = data?.code ?? `HTTP_${status}`;
		const message = data?.message ?? fallbackMessage;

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
