import { type MutationOptions, mutationOptions } from '@tanstack/react-query';
import { type AttendanceStatus, attendance, type ReviewAbsenceReasonRequest } from '@dpm-core/api';
import { toApiError } from '@dpm-core/api/error';

import { toast } from '@/lib/toast';

const MUTATE_KEY = 'ATTENDANCE';

interface ModifyAttendanceStatusParams {
	attendanceStatus: AttendanceStatus;
}

type ModifyAttendanceStatusOptions = MutationOptions<
	unknown,
	Error,
	ModifyAttendanceStatusParams,
	unknown
>;

/* 출석 상태 변경 */
export const modifyAttendanceStatusOptions = (
	sessionId: number,
	memberId: number,
	options?: ModifyAttendanceStatusOptions,
) =>
	mutationOptions({
		mutationKey: [MUTATE_KEY, sessionId],
		mutationFn: (params: ModifyAttendanceStatusParams) =>
			attendance.modifyAttendanceStatus({ sessionId, memberId, ...params }),
		onError: async (error) => {
			const { message } = await toApiError(error, '출석 정보 수정에 실패했습니다.');
			toast.error(message);
		},
		...options,
	});

export const reviewAbsenceReasonOptions = (sessionId: number, memberId: number) =>
	mutationOptions({
		mutationKey: [MUTATE_KEY, 'absence-review', sessionId, memberId],
		mutationFn: (params: Pick<ReviewAbsenceReasonRequest, 'approved'>) =>
			attendance.reviewAbsenceReason({ sessionId, memberId, ...params }),
	});
