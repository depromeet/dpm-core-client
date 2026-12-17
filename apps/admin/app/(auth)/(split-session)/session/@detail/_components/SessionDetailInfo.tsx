'use client';

import { type PropsWithChildren, Suspense } from 'react';
import type { ErrorBoundaryFallbackProps } from '@suspensive/react';
import { ErrorBoundary } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { GAPageTracker } from '@dpm-core/analytics';
import { CopyButton } from '@dpm-core/shared';

import { ErrorBox } from '@/components/error-box';
import { LoadingBox } from '@/components/loading-box';
import { useIsMobile } from '@/hooks/use-mobile';
import { formatISOStringHHMM, formatISOStringToFullDateString } from '@/lib/date';
import { getSessionDetailQuery } from '@/remotes/queries/session';

import { SessionDropDownMenu } from './SessionDropDownMenu';

interface SessionDetailInfoProps {
	sessionId: number;
}

const SessionDetailInfoContainer = (props: SessionDetailInfoProps) => {
	const { sessionId } = props;

	const {
		data: { data: sessionDetail },
	} = useSuspenseQuery(getSessionDetailQuery(Number(sessionId)));

	const isMobile = useIsMobile();

	return (
		<div className="flex flex-col gap-y-5">
			<GAPageTracker type="session-detail" sessionId={String(sessionId)} />
			<div className="flex items-start justify-between">
				<h3 className="self-start text-title1 font-bold text-label-normal">{sessionDetail.name}</h3>
				{!isMobile && <SessionDropDownMenu sessionId={sessionId} />}
			</div>

			<SessionDetailInfoBox label="세션 정보">
				<p className="text-body2 font-semibold text-label-assistive">세션 주차</p>
				<p className="text-body2 font-medium text-label-subtle">{`${sessionDetail.week}주차`}</p>
				<p className="text-body2 font-semibold text-label-assistive">세션명</p>
				<p className="text-body2 font-medium text-label-subtle">{sessionDetail.name}</p>
				<p className="text-body2 font-semibold text-label-assistive">세션 날짜</p>
				<p className="text-body2 font-medium text-label-subtle">
					{formatISOStringToFullDateString(sessionDetail.date)}
				</p>
				<p className="text-body2 font-semibold text-label-assistive">세션 장소</p>
				<p className="text-body2 font-medium text-label-subtle">
					{sessionDetail.isOnline ? '온라인' : sessionDetail.place}
				</p>
			</SessionDetailInfoBox>

			<SessionDetailInfoBox label="출석 코드">
				<p className="text-body2 leading-none font-semibold text-label-assistive">출석 코드</p>
				<div className="flex items-center justify-between">
					<p className="text-body2 font-medium text-label-subtle">{sessionDetail.attendanceCode}</p>
					<CopyButton value={sessionDetail.attendanceCode} />
				</div>
			</SessionDetailInfoBox>

			<SessionDetailInfoBox label="출석/지각 시간">
				<p className="text-body2 font-semibold text-label-assistive">출석 시간</p>
				<p className="text-body2 font-medium text-label-subtle">
					{formatISOStringHHMM(sessionDetail.attendanceStart)} -{' '}
					{dayjs(sessionDetail.lateStart).subtract(1, 'minute').format('HH:mm')}
				</p>

				<p className="text-body2 font-semibold text-label-assistive">지각 시간</p>
				<p className="text-body2 font-medium text-label-subtle">
					{formatISOStringHHMM(sessionDetail.lateStart)} -{' '}
					{dayjs(sessionDetail.absentStart).subtract(1, 'minute').format('HH:mm')}
				</p>
			</SessionDetailInfoBox>

			{sessionDetail.feedback && (
				<SessionDetailInfoBox label="피드백 링크">
					<p className="text-body2 font-semibold text-label-assistive">링크 복사</p>
					<div className="flex items-center justify-between">
						<p className="text-body2 font-medium text-label-subtle">피드백 링크</p>
						<CopyButton
							value={getSessionFeedbackUrl(sessionId)}
							successMessage="피드백 링크를 복사했습니다."
							aria-label="피드백 링크 복사"
						/>
					</div>
				</SessionDetailInfoBox>
			)}
		</div>
	);
};

const getSessionFeedbackUrl = (sessionId: number) => {
	const clientOrigin =
		process.env.NEXT_PUBLIC_STAGE === 'production'
			? 'https://core.depromeet.com'
			: 'https://dev.depromeet.com';

	return `${clientOrigin}/session/${sessionId}/feedback?source=shared`;
};

interface SessionDetailInfoBoxProps {
	label: string;
	actions?: React.ReactNode;
}

const SessionDetailInfoBox = ({
	label,
	actions,
	children,
}: PropsWithChildren<SessionDetailInfoBoxProps>) => {
	return (
		<div className="flex flex-col">
			<div className="mb-2 flex items-center justify-between">
				<span className="text-body1 font-semibold text-label-subtle">{label}</span>
				{actions}
			</div>

			<div className="grid grid-cols-[70px_1fr] items-center gap-x-4 gap-y-3 rounded-lg bg-background-subtle px-5 py-3">
				{children}
			</div>
		</div>
	);
};

const SessionErrorFallback = ({ reset }: ErrorBoundaryFallbackProps) => (
	<ErrorBox onReset={reset} />
);

export const SessionDetailInfo = ({ sessionId }: SessionDetailInfoProps) => {
	return (
		<ErrorBoundary fallback={SessionErrorFallback}>
			<Suspense fallback={<LoadingBox />}>
				<SessionDetailInfoContainer sessionId={sessionId} />
			</Suspense>
		</ErrorBoundary>
	);
};
