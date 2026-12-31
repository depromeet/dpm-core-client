import { queryOptions } from '@tanstack/react-query';
import { attendance } from '@dpm-core/api';
import { toApiError } from '@dpm-core/api/error';

const QUERY_KEY = 'ATTENDANCE';

export const getAttendanceMeOptions = () =>
	queryOptions({
		queryKey: [QUERY_KEY, 'me'],
		queryFn: async () => {
			try {
				const response = await attendance.getMe();
				return { ...response, isError: false as const };
			} catch (error) {
				const { code } = await toApiError(error);
				if (code === 'ATTENDANCE-404-01') return { isError: true as const };

				throw error;
			}
		},
		retry: false,
	});

interface getAttendanceMeBySessionIdOptionsParams {
	sessionId: number;
}
export const getAttendanceMeBySessionIdOptions = (
	params: getAttendanceMeBySessionIdOptionsParams,
) =>
	queryOptions({
		queryKey: [QUERY_KEY, 'me', params],
		queryFn: () => attendance.getMeBySessionId(params),
		retry: false,
	});

export const getMyAbsenceReasonOptions = (params: { sessionId: number }) =>
	queryOptions({
		queryKey: [QUERY_KEY, 'absence-reason', 'me', params],
		queryFn: () => attendance.getMyAbsenceReason(params),
		retry: false,
	});
