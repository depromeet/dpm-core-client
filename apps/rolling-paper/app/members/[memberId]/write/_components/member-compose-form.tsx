'use client';

import { redirect } from 'next/navigation';
import { ErrorBoundary, type ErrorBoundaryFallbackProps, Suspense } from '@suspensive/react';
import { QueryErrorResetBoundary, useSuspenseQueries } from '@tanstack/react-query';

import { RouteError } from '@/app/_components/route-error';
import { getApiErrorStatus } from '@/shared/api';
import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Button, Skeleton } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';

import { ComposeForm } from './compose-form';

interface MemberComposeFormProps {
	memberId: number;
}

export function MemberComposeForm({ memberId }: MemberComposeFormProps) {
	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary onReset={reset} fallback={MemberComposeError}>
					<Suspense clientOnly fallback={<MemberComposeFormSkeleton />}>
						<MemberComposeFormContent memberId={memberId} />
					</Suspense>
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	);
}

function MemberComposeFormContent({ memberId }: MemberComposeFormProps) {
	const [recipient, currentMember] = useSuspenseQueries({
		queries: [rollingPaperQueries.memberRollingPapers(memberId), rollingPaperQueries.myInfo],
	});
	const name = recipient.data.owner.name ?? '알 수 없는 사용자';

	if (!currentMember.data) {
		redirect('/');
	}

	return <ComposeForm member={{ id: memberId, name }} senderName={currentMember.data.name} />;
}

function MemberComposeFormSkeleton() {
	return (
		<div aria-busy="true" className="relative z-10 flex min-h-0 flex-1 flex-col">
			<AppLayout.Header className="bg-rp-night-950" aria-hidden="true">
				<div className="grid h-full place-items-center">
					<Skeleton className="bg-rp-navy h-4 w-36 rounded-md" />
				</div>
			</AppLayout.Header>
			<div aria-hidden="true" className="flex min-h-0 flex-1 flex-col overflow-y-auto">
				<div className="flex shrink-0 flex-col gap-3 px-9 py-5">
					<Skeleton className="bg-rp-navy aspect-square w-full rounded-[1.25rem]" />
					<Skeleton className="bg-rp-navy h-4 w-3/4 rounded-md" />
				</div>
				<div className="shrink-0 px-4 pb-3">
					<div className="flex h-12.5 items-center">
						<Skeleton className="bg-rp-navy h-4 w-14 rounded-md" />
					</div>
					<div className="grid grid-cols-4 gap-3">
						{['holly', 'bells', 'tree', 'snowman'].map((paper) => (
							<Skeleton key={paper} className="bg-rp-navy aspect-square rounded-xl" />
						))}
					</div>
				</div>
				<div className="shrink-0 px-4 pb-3">
					<div className="flex h-12.5 items-center">
						<Skeleton className="bg-rp-navy h-4 w-20 rounded-md" />
					</div>
					<Skeleton className="bg-rp-navy h-10 rounded-xl" />
					<Skeleton className="bg-rp-navy mt-2 h-4.25 w-2/3 rounded-md" />
				</div>
				<AppLayout.Footer className="pt-3">
					<Button
						type="button"
						variant="navy"
						disabled
						className="w-full disabled:text-transparent motion-safe:animate-pulse"
					>
						보내기
					</Button>
				</AppLayout.Footer>
			</div>
		</div>
	);
}

function MemberComposeError({ error, reset }: ErrorBoundaryFallbackProps) {
	const status = getApiErrorStatus(error);
	const isInvalidMember = status === 400 || status === 404;

	if (isInvalidMember) {
		redirect('/');
	}

	return <RouteError onRetry={reset} />;
}
