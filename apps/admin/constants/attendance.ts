import type { AttendanceStatus, MemberAttendanceStatus } from '@dpm-core/api';

export const ATTENDANCE_LABEL_MAP: Record<AttendanceStatus, string> = {
	PRESENT: '출석',
	ABSENT: '결석',
	LATE: '지각',
	EXCUSED_ABSENT: '인정',
	PENDING: '미출석',
};

export const ATTENDANCE_MEMBER_LABEL_MAP: Record<MemberAttendanceStatus, string> = {
	NORMAL: '수료 가능',
	AT_RISK: '수료 위험',
	IMPOSSIBLE: '수료 불가',
};

const attendanceStatusOrder = ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED_ABSENT', 'PENDING'] as const;

export const ATTENDANCE_STATUS_OPTIONS = attendanceStatusOrder.map((value) => ({
	value,
	label: ATTENDANCE_LABEL_MAP[value],
}));
