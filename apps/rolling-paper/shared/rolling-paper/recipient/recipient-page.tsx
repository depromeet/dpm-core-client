'use client';

import { redirect, usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { ErrorBoundary, Suspense, useErrorBoundaryFallbackProps } from '@suspensive/react';
import { QueryErrorResetBoundary, useSuspenseQuery } from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import { isTransientQueryError } from '@/shared/api/query-error';
import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { RouteError, Snowfall } from '@/shared/components';
import { Skeleton } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/clarity';

import type { RecipientTarget } from '../recipient-target';
import { RecipientLetterList } from './recipient-letter-list';
import { RecipientFooter, RecipientHeader } from './recipient-navigation';
import { RecipientProfile } from './recipient-profile';
import { RecipientWriteHrefContext } from './recipient-write-href';

interface RecipientPageProps {
	target: RecipientTarget;
	backHref: string;
	writeHref: string;
}

export function RecipientPage({ target, backHref, writeHref }: RecipientPageProps) {
	const isInvite = 'slug' in target;
	const errorRedirect = isInvite ? backHref : '/';

	return (
		<RecipientWriteHrefContext value={writeHref}>
			<QueryErrorResetBoundary>
				{({ reset }) => (
					<ErrorBoundary
						onReset={reset}
						fallback={<RecipientPageError errorRedirect={errorRedirect} isInvite={isInvite} />}
					>
						<Suspense clientOnly fallback={<RecipientPageSkeleton backHref={backHref} />}>
							<RecipientPageContent target={target} backHref={backHref} />
						</Suspense>
					</ErrorBoundary>
				)}
			</QueryErrorResetBoundary>
		</RecipientWriteHrefContext>
	);
}

function RecipientPageContent({
	target,
	backHref,
}: Pick<RecipientPageProps, 'target' | 'backHref'>) {
	const recipientQuery =
		'slug' in target
			? rollingPaperQueries.inviteRollingPapers(target.slug)
			: rollingPaperQueries.memberRollingPapers(target.memberId);
	const { data, error, isFetching } = useSuspenseQuery(recipientQuery);
	const { owner, receivedCount, rollingPapers } = data;
	const name = owner.name ?? '알 수 없는 사용자';
	const hasSettledError = error && !isFetching && !isTransientQueryError(error);

	if (hasSettledError) {
		throw error;
	}

	return (
		<>
			<RecipientViewTracker />
			<Snowfall />
			<RecipientHeader name={name} backHref={backHref} />
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
				<div className="flex shrink-0 grow flex-col gap-6 px-4 pt-3">
					<RecipientProfile owner={owner} name={name} />
					<RecipientLetterList name={name} letters={rollingPapers} receivedCount={receivedCount} />
				</div>
				<RecipientFooter name={name} />
			</div>
		</>
	);
}

function RecipientViewTracker() {
	const lastTrackedPathname = useRef<string | null>(null);
	const pathname = usePathname();
	const { track } = useClarity();

	useEffect(() => {
		if (lastTrackedPathname.current === pathname) {
			return;
		}

		lastTrackedPathname.current = pathname;
		track(CLARITY_ACTION_ID.RP_PROFILE.VIEW);
	}, [pathname, track]);

	return null;
}

interface RecipientPageErrorProps {
	errorRedirect: string;
	isInvite: boolean;
}

function RecipientPageError({ errorRedirect, isInvite }: RecipientPageErrorProps) {
	const { error, reset } = useErrorBoundaryFallbackProps();
	const status = getApiErrorStatus(error);
	const isInvalidRecipient = status === 400 || status === 404;
	const isUnauthenticatedInvite = isInvite && status === 401;
	const shouldRedirect = isInvalidRecipient || isUnauthenticatedInvite;

	if (shouldRedirect) {
		redirect(errorRedirect);
	}

	return <RouteError onRetry={reset} />;
}

export function RecipientPageSkeleton({ backHref }: Pick<RecipientPageProps, 'backHref'>) {
	return (
		<>
			<RecipientHeader backHref={backHref} />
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
				<AppLayout.Footer className="bg-(image:--background-image-rp-footer-night) pt-5">
					<Skeleton className="bg-rp-navy h-12 rounded-lg" />
				</AppLayout.Footer>
			</div>
		</>
	);
}
