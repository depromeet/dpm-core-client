import type { AttendanceStatus } from '@dpm-core/api';
import { ATTENDANCE_STATUS_MAP } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

interface AttendanceLabelProps extends React.ComponentProps<'span'> {
	status: AttendanceStatus;
}

const AttendanceStatusLabel = ({ status, className, ...props }: AttendanceLabelProps) => {
	const { icon, label } = ATTENDANCE_STATUS_MAP[status];

	return (
		<span className={cn('flex items-center space-x-1', className)} {...props}>
			{icon}
			<strong
				className={cn(
					'text-body2 font-semibold',
					status === 'PENDING' ? 'text-label-assistive' : 'text-label-subtle',
				)}
			>
				{label}
			</strong>
		</span>
	);
};

export default AttendanceStatusLabel;
