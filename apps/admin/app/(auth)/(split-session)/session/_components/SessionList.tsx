'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import type { ErrorBoundaryFallbackProps } from '@suspensive/react';
import { ErrorBoundary } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { Virtuoso } from 'react-virtuoso';
import type { SessionListItem } from '@dpm-core/api';
import { Button, Calender, ChevronRight, Clock } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';
import { formatDotFullDate } from '@dpm-core/utils/date';

import { ErrorBox } from '@/components/error-box';
import { LoadingBox } from '@/components/loading-box';
import { Pressable } from '@/components/motion';
import { CLARITY_ACTION_ID } from '@/constants/clarity';
import { formatISOStringHHMM } from '@/lib/date';
import { formatSessionWeekString } from '@/lib/session/format';
import { useClarity } from '@/providers/admin-clarity-adapter';
import { getSessionListQuery } from '@/remotes/queries/session';

const FEEDBACK_STATUS_LABEL = {
	SCHEDULED: '피드백 수집 예정',
	IN_PROGRESS: '피드백 수집 중',
	CLOSED: '피드백 결과 보기',
} as const;

const renderSessionItem = (_: number, session: SessionListItem) => (
	<SessionItem key={session.id} session={session} />
);

const SessionListContainer = () => {
	const {
		data: { data: sessionResponse },
	} = useSuspenseQuery(getSessionListQuery);

	return (
		<div className="flex h-full w-full flex-col pb-15">
			<div className="mt-6 mb-5 hidden justify-between md:flex">
				<h3 className="flex items-center">
					<span className="mr-2 text-title1 font-bold">세션 목록</span>
					<span className="text-primary-normal">{sessionResponse.sessions.length}</span>
				</h3>
				<div className="flex gap-4">
					<Button asChild size="md" variant="secondary" className="w-[106px] gap-3 rounded-lg px-2">
						<Link href="/session/create">
							<Plus className="size-4 shrink-0" aria-hidden="true" />
							<span>세션 추가</span>
						</Link>
					</Button>
				</div>
			</div>
			<Virtuoso
				data={sessionResponse.sessions}
				className="[&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-track]:bg-gray-100"
				itemContent={renderSessionItem}
			/>
		</div>
	);
};

function SessionItem({ session }: { session: SessionListItem }) {
	const params = useParams();
	const router = useRouter();
	const { track } = useClarity();

	const handleClickSession = (tab: 'info' | 'feedback' = 'info') => {
		const query = tab === 'feedback' ? '?tab=feedback' : '';
		const href = `/session/${session.id}${query}`;

		if (params.id) {
			router.replace(href, { scroll: false });
		} else {
			router.push(href, { scroll: false });
		}
	};

	const selected = Number(params.id) === session.id;
	const feedbackStatus = session.feedback?.status;
	const feedbackLabel = feedbackStatus ? FEEDBACK_STATUS_LABEL[feedbackStatus] : null;

	return (
		<div
			className={cn(
				'group flex w-full items-center border-b border-line-subtle px-3 py-4 hover:bg-background-strong',
				selected && 'bg-background-strong',
			)}
		>
			<Pressable
				variant="none"
				size="none"
				className="flex min-w-0 flex-1 items-center justify-between self-stretch text-left"
				onClick={() => handleClickSession('info')}
			>
				<div className="flex min-w-0 flex-1 flex-col">
					<p className="mb-0.5 text-caption1 font-medium text-label-assistive">
						{formatSessionWeekString(session.week)}
					</p>
					<h3 className="mb-1.5 truncate text-body1 font-semibold text-label-normal">
						{session.name}
					</h3>
					<div className="flex items-center gap-x-1">
						<Calender />
						<p className="ml-0.5 text-caption1 font-medium text-label-assistive">
							{formatDotFullDate(session.date)}
						</p>

						<Clock className="ml-2" />

						<p className="ml-0.5 text-caption1 font-medium text-label-assistive">
							{formatISOStringHHMM(session.date)}
						</p>
					</div>
				</div>
				{!feedbackLabel && <ChevronRight className="size-4 flex-none text-icon-noraml" />}
			</Pressable>
			{feedbackLabel ? (
				<Button
					variant="none"
					size="none"
					className={cn(
						'ml-5 h-9 flex-none cursor-pointer justify-center rounded-md px-2 text-body2 font-medium',
						feedbackStatus === 'CLOSED'
							? 'w-[116px] bg-primary-extralight text-primary-normal hover:bg-primary-light hover:text-primary-strong'
							: 'bg-background-strong text-label-assistive hover:bg-background-heavy hover:text-label-subtle',
						feedbackStatus === 'CLOSED' || feedbackStatus === 'SCHEDULED'
							? 'w-[116px]'
							: 'w-[104px]',
					)}
					onClick={() => {
						try {
							track(CLARITY_ACTION_ID.SESSION.INSIGHT_BUTTON_CLICK);
						} catch {
							// 분석 이벤트가 실패해도 피드백 탭으로 이동한다.
						}
						handleClickSession('feedback');
					}}
				>
					{feedbackLabel}
				</Button>
			) : null}
			{feedbackLabel ? (
				<Pressable
					variant="none"
					size="none"
					className="ml-5 flex size-4 flex-none cursor-pointer items-center justify-center"
					aria-label={`${session.name} 정보 보기`}
					onClick={() => handleClickSession('info')}
				>
					<ChevronRight className="size-4 text-icon-noraml" />
				</Pressable>
			) : null}
		</div>
	);
}

const SessionErrorFallback = ({ reset }: ErrorBoundaryFallbackProps) => (
	<ErrorBox onReset={reset} />
);

export const SessionList = () => {
	return (
		<ErrorBoundary fallback={SessionErrorFallback}>
			<Suspense
				fallback={
					<div className="flex h-full flex-col">
						<LoadingBox />
					</div>
				}
			>
				<SessionListContainer />
			</Suspense>
		</ErrorBoundary>
	);
};
