'use client';

import { redirect } from 'next/navigation';
import { ErrorBoundary, type ErrorBoundaryFallbackProps, Suspense } from '@suspensive/react';
import { QueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query';

import { RouteError } from '@/app/_components/route-error';
import { getApiErrorStatus } from '@/shared/api';
import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Snowfall } from '@/shared/components';
import { Skeleton } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';
import { MemberRouteFrom } from '@/shared/rolling-paper';

import { RecipientLetterList } from './recipient-letter-list';
import { RecipientFooter, RecipientHeader } from './recipient-navigation';
import { RecipientProfile } from './recipient-profile';

interface RecipientPageProps {
	memberId: number;
	isReply: boolean;
}

export function RecipientPage({ memberId, isReply }: RecipientPageProps) {
	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary onReset={reset} fallback={RecipientPageError}>
					<Suspense clientOnly fallback={<RecipientPageSkeleton isReply={isReply} />}>
						<RecipientPageContent memberId={memberId} isReply={isReply} />
					</Suspense>
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	);
}

function RecipientPageContent({ memberId, isReply }: RecipientPageProps) {
	const { data, error, isFetching } = useSuspenseQuery(
		rollingPaperQueries.memberRollingPapers(memberId),
	);
	const { owner, receivedCount, rollingPapers } = data;
	const name = owner.name ?? '알 수 없는 사용자';
	const writeHref = `/members/${memberId}/write${isReply ? `?from=${MemberRouteFrom.Me}` : ''}`;
	const hasSettledError = error && !isFetching;

	if (hasSettledError) {
		throw error;
	}

	return (
		<>
			<Snowfall />
			<RecipientHeader name={name} isReply={isReply} />
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
				<div className="flex shrink-0 flex-col gap-6 px-4 pt-3">
					<RecipientProfile owner={owner} name={name} />
					<RecipientLetterList
						name={name}
						letters={rollingPapers}
						receivedCount={receivedCount}
						writeHref={writeHref}
					/>
				</div>
				<RecipientFooter name={name} writeHref={writeHref} />
			</div>
		</>
	);
}

function RecipientPageError({ error, reset }: ErrorBoundaryFallbackProps) {
	const status = getApiErrorStatus(error);
	const isInvalidMember = status === 400 || status === 404;

	if (isInvalidMember) {
		redirect('/');
	}

	return <RouteError onRetry={reset} />;
}

function RecipientPageSkeleton({ isReply }: Pick<RecipientPageProps, 'isReply'>) {
	return (
		<>
			<RecipientHeader isReply={isReply} />
			<output className="sr-only">롤링페이퍼를 불러오는 중이에요</output>
			<div aria-hidden="true" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
				<div className="flex shrink-0 flex-col gap-6 px-4 pt-3">
					<div className="bg-rp-navy flex items-center gap-3 rounded-xl p-4">
						<Skeleton className="bg-rp-sora-muted/25 size-15 shrink-0 rounded-full" />
						<div className="flex flex-col gap-2">
							<Skeleton className="bg-rp-sora-muted/25 h-4 w-20 rounded" />
							<Skeleton className="bg-rp-sora-muted/25 h-3.5 w-28 rounded" />
						</div>
					</div>
					<div>
						<div className="flex min-h-6 items-center justify-between gap-2">
							<Skeleton className="bg-rp-sora-muted/25 h-4 w-32 rounded" />
							<Skeleton className="bg-rp-sora-muted/25 h-4 w-20 rounded" />
						</div>
						<div className="mt-5 grid grid-cols-2 gap-3">
							{[1, 2, 3, 4].map((card) => (
								<Skeleton key={card} className="bg-rp-navy aspect-square rounded-[1.25rem]" />
							))}
						</div>
					</div>
				</div>
				<AppLayout.Footer className="pt-5 [--rp-wide-background-image:var(--background-image-rp-footer-night)]">
					<Skeleton className="bg-rp-navy h-12 rounded-lg" />
				</AppLayout.Footer>
			</div>
		</>
	);
}
