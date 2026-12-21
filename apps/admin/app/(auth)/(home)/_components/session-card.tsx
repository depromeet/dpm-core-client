import Link from 'next/link';
import { cn } from '@dpm-core/utils/cn';

interface SessionCardProps {
	subtitle: string;
	title: string;
	startTimeInfo: string;
	place: string;
	sessionId?: string;
	className?: string;
}

const SessionCard = ({
	subtitle,
	title,
	startTimeInfo,
	place,
	sessionId,
	className,
}: SessionCardProps) => {
	// 고유한 view-transition-name을 위한 스타일
	const cardStyle = sessionId
		? {
				viewTransitionName: `session-card-${sessionId}`,
			}
		: {};

	return (
		<Link
			href={`/session/${sessionId}`}
			className={cn(
				'animate-view-transition flex cursor-pointer flex-col rounded-lg bg-background-subtle p-5 transition-colors hover:bg-background-strong',
				className,
			)}
			style={cardStyle}
		>
			<small
				className="text-caption1 text-label-subtle"
				style={sessionId ? { viewTransitionName: `session-subtitle-${sessionId}` } : {}}
			>
				{subtitle}
			</small>
			<h3
				className="text-body1 font-semibold"
				style={sessionId ? { viewTransitionName: `session-title-${sessionId}` } : {}}
			>
				{title}
			</h3>
			<div className="my-4 h-px w-full bg-line-normal" />
			<div className="flex flex-col gap-y-3">
				<div className="flex gap-x-4 text-body2 md:text-body1">
					<span className="w-[70px] font-semibold text-label-assistive">세션 시간</span>
					<span className="inline-flex font-medium text-label-subtle">{startTimeInfo}</span>
				</div>
				<div className="flex gap-x-4 text-body2 md:text-body1">
					<span className="w-[70px] font-semibold text-label-assistive">세션 장소</span>
					<span className="inline-flex font-medium text-label-subtle">{place}</span>
				</div>
			</div>
		</Link>
	);
};

export { SessionCard };
