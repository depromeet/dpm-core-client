import { toApiError } from '@/shared/api';
import { OfflineWriteError } from '@/shared/api/rolling-paper';

const fallbackMessage = '보내지 못했어요. 다시 시도해주세요.';

export async function getWriteError(error: unknown) {
	if (error instanceof OfflineWriteError) {
		return { status: null, code: 'OFFLINE', message: '인터넷 연결 후 다시 시도해 주세요.' };
	}

	const { status, code, message } = await toApiError(error, fallbackMessage);

	// 서버의 시간 초과도 API 라우트를 거쳐 502로 전달될 수 있음
	if (code === 'TIMEOUT' || status === 408 || status === 504) {
		return { status, code, message: '응답이 늦어요. 다시 시도해 주세요.' };
	}

	if (status !== null && status >= 500) {
		return { status, code, message: '서버 오류예요. 다시 시도해 주세요.' };
	}

	if (status !== null) {
		return { status, code, message: message.trim() || fallbackMessage };
	}

	if (!navigator.onLine) {
		return { status, code, message: '연결이 끊겼어요. 다시 시도해 주세요.' };
	}

	const isNetworkError =
		error instanceof TypeError &&
		/failed to fetch|load failed|networkerror|network request failed/i.test(error.message);
	if (isNetworkError) {
		return { status, code, message: '서버에 연결하지 못했어요.' };
	}

	return { status, code, message: fallbackMessage };
}
