import { HTTPError } from 'ky';
import { z } from 'zod';

import { toast } from '@/lib/toast';

const FALLBACK_MESSAGE = '출석 정보 수정에 실패했습니다.';

const attendanceErrorSchema = z.object({
	message: z.string().trim().min(1).catch(FALLBACK_MESSAGE),
});

export async function handleAttendanceStatusError(error: unknown) {
	if (!(error instanceof HTTPError)) {
		toast.error(FALLBACK_MESSAGE);
		return;
	}

	const body: unknown = await error.response.json().catch(() => null);
	const { data } = attendanceErrorSchema.safeParse(body);
	toast.error(data?.message ?? FALLBACK_MESSAGE);
}
