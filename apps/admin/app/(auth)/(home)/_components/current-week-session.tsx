'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo } from 'react';
import type { ErrorBoundaryFallbackProps } from '@suspensive/react';
import { ErrorBoundary } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { gaTrackHomeEnter } from '@dpm-core/analytics';
import { Aesterisk, Button, ChevronRight } from '@dpm-core/shared';

import { LoadingBox } from '@/components/loading-box';
import { formatISOStringToFullDateString } from '@/lib/date';
import { getCurrentWeekSessionQuery } from '@/remotes/queries/session';

import { SessionCard } from './session-card';
import { useSession } from './session-provider';

const CurrentWeekSessionContainer = () => {
	const {
		data: {
			data: { session: currentWeekSession },
		},
	} = useSuspenseQuery(getCurrentWeekSessionQuery);
	const { sessions } = useSession();

	const nextWeekSession = useMemo(() => {
		if (!currentWeekSession || !sessions?.length) return null;
		return sessions.find((session) => session.week === currentWeekSession.week + 1) || null;
	}, [sessions, currentWeekSession]);

	useEffect(() => {
		const sessionId = currentWeekSession?.id?.toString() || 'home';
		gaTrackHomeEnter(sessionId);
	}, [currentWeekSession]);

	const renderSessionCards = () => {
		if (!currentWeekSession) {
			return (
				<div className="flex h-[166px] flex-col items-center justify-center">
					<Aesterisk />
					<p className="text-body1 font-semibold text-label-assistive">
						아직 등록된 세션 정보가 없어요
					</p>
				</div>
			);
		}

		return (
			<div className="flex gap-3">
				<SessionCard
					className="flex-1"
					subtitle={`${currentWeekSession.week}주차 세션`}
					title={currentWeekSession.name}
					startTimeInfo={formatISOStringToFullDateString(currentWeekSession.date)}
					place={currentWeekSession.isOnline ? '온라인' : currentWeekSession.place}
					sessionId={currentWeekSession.id.toString()}
				/>

				{nextWeekSession && (
					<SessionCard
						className="hidden flex-1 md:flex"
						subtitle={`${nextWeekSession.week}주차 세션`}
						title={nextWeekSession.name}
						startTimeInfo={formatISOStringToFullDateString(nextWeekSession.date)}
						place={nextWeekSession.isOnline ? '온라인' : nextWeekSession.place}
						sessionId={nextWeekSession.id.toString()}
					/>
				)}
			</div>
		);
	};

	return (
		<section>
			<div className="mb-3.5 hidden items-center gap-3 md:flex">
				<h3 className="text-title1 font-bold text-label-normal">세션</h3>
				<Button variant="text" className="gap-0" asChild>
					<Link href="/session">
						전체보기
						<ChevronRight className="size-4" />
					</Link>
				</Button>
			</div>

			{renderSessionCards()}
		</section>
	);
};

const CurrentWeekSessionErrorFallback = ({ reset }: ErrorBoundaryFallbackProps) => (
	<div className="flex h-full flex-col items-center justify-center">
		<p className="text-body2 font-semibold">세션 정보 조회에 실패했어요.</p>
		<Button type="button" onClick={() => reset()}>
			다시 시도
		</Button>
	</div>
);

const CurrentWeekSession = () => (
	<ErrorBoundary fallback={CurrentWeekSessionErrorFallback}>
		<Suspense fallback={<LoadingBox />}>
			<CurrentWeekSessionContainer />
		</Suspense>
	</ErrorBoundary>
);

export { CurrentWeekSession };
