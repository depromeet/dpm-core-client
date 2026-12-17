import type { AbsenceReasonStatus, AttendanceStatus } from '@dpm-core/api';
import { CircleCheck, CircleDot, CircleMinus, CircleX } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { ATTENDANCE_LABEL_MAP } from '@/constants/attendance';

const ATTENDANCE_STATUS_ICONS = {
	PRESENT: <CircleCheck color="#5E83FE" size={16} />,
	ABSENT: <CircleX color="#FF7070" size={16} />,
	LATE: <CircleMinus color="#FFC06E" size={16} />,
	EXCUSED_ABSENT: <CircleMinus color="#3EA32C" size={16} />,
	PENDING: <CircleDot color="#9CA3AF" size={16} />,
} satisfies Record<AttendanceStatus, React.ReactNode>;

interface AttendanceLabelProps extends React.ComponentProps<'span'> {
	status: AttendanceStatus;
	absenceReasonStatus?: AbsenceReasonStatus;
}

const AttendanceStatusLabel = ({ status, absenceReasonStatus, ...props }: AttendanceLabelProps) => {
	const { className, ...restProps } = props;
	const isReviewPending = absenceReasonStatus === 'PENDING';
	const icon = ATTENDANCE_STATUS_ICONS[isReviewPending ? 'PENDING' : status];
	const label = isReviewPending ? '검토 대기' : ATTENDANCE_LABEL_MAP[status];

	return (
		<span
			className={cn('flex items-center gap-1 text-body2 font-semibold', className)}
			{...restProps}
		>
			{icon}
			<span>{label}</span>
		</span>
	);
};

export default AttendanceStatusLabel;
