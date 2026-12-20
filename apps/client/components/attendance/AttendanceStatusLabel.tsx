import type { AbsenceReasonStatus, AttendanceStatus } from '@dpm-core/api';
import { ATTENDANCE_STATUS_MAP } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

interface AttendanceLabelProps extends React.ComponentProps<'span'> {
	status: AttendanceStatus;
	absenceReasonStatus?: AbsenceReasonStatus;
}

const AttendanceStatusLabel = ({ status, absenceReasonStatus, ...props }: AttendanceLabelProps) => {
	const { className, ...restProps } = props;
	const { icon, label } =
		absenceReasonStatus === 'PENDING'
			? { ...ATTENDANCE_STATUS_MAP.PENDING, label: '검토 대기' }
			: ATTENDANCE_STATUS_MAP[status];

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
