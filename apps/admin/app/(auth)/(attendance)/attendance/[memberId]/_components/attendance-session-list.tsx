import Link from 'next/link';
import type { AttendanceSession } from '@dpm-core/api';
import { Calender, Clock } from '@dpm-core/shared';
import { formatDotFullDate, formatTimeOnly } from '@dpm-core/utils/date';

import AttendanceStatusLabel from '@/components/attendance/AttendanceStatusLabel';

interface AttendanceSessionListProps {
	memberId: number;
	sessions: AttendanceSession[];
}

export const AttendanceSessionList = (props: AttendanceSessionListProps) => {
	const { memberId, sessions } = props;
	return (
		<section className="px-4">
			{sessions.map((session) => (
				<SessionItem key={session.id} memberId={memberId} {...session} />
			))}
		</section>
	);
};

const SessionItem = (props: AttendanceSession & { memberId: number }) => {
	const { memberId, id: sessionId, week, eventName, date, attendanceStatus } = props;
	return (
		<Link
			href={`/attendance/${memberId}/${sessionId}`}
			className="flex w-full items-center justify-between border-b border-line-normal px-3 py-4"
		>
			<div>
				<p className="mb-0.5 text-caption1 font-medium text-label-assistive">{week}주차 세션</p>
				<p className="mb-0.5 text-body1 font-semibold text-label-normal">{eventName}</p>
				<p className="flex gap-2 text-caption1 font-medium text-label-assistive">
					<span className="flex items-center gap-0.5">
						<Calender />
						<time dateTime={date}>{formatDotFullDate(date)}</time>
					</span>
					<span className="flex items-center gap-0.5">
						<Clock />
						{formatTimeOnly(date)}
					</span>
				</p>
			</div>
			<AttendanceStatusLabel status={attendanceStatus} />
		</Link>
	);
};
