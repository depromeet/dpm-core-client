import type { AttendanceStatus } from '@dpm-core/api';
import { cn } from '@dpm-core/utils/cn';

import { ATTENDANCE_LABEL_MAP } from '@/constants/attendance';

import { ATTENDANCE_STATUS_ICONS } from './attendance-icons';

interface AttendanceLabelProps extends React.ComponentProps<'span'> {
	status: AttendanceStatus;
}

const AttendanceStatusLabel = ({ status, className, ...props }: AttendanceLabelProps) => {
	const icon = ATTENDANCE_STATUS_ICONS[status];
	const label = ATTENDANCE_LABEL_MAP[status];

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
