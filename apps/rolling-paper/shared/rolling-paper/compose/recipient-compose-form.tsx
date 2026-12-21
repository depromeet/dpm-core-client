import { redirect, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ErrorBoundary, Suspense, useErrorBoundaryFallbackProps } from '@suspensive/react';
import { QueryErrorResetBoundary, useSuspenseQueries } from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { RouteError } from '@/shared/components';
import { Button, Skeleton } from '@/shared/components/ui';
import { getInvitationPath } from '@/shared/invitation/paths';
import { AppLayout } from '@/shared/layout';
import type { RecipientTarget } from '@/shared/rolling-paper';

import { ComposeForm, type ComposeTarget } from './compose-form';
import { SendComplete, type SendCompleteProps } from './send-complete';

interface RecipientComposeFormProps {
	target: ComposeTarget;
}

export function RecipientComposeForm({ target }: RecipientComposeFormProps) {
	// 공유 후 받은 목록이 갱신돼도 이미 답장한 편지의 완료 화면은 유지한다.
	const [completed, setCompleted] = useState<SendCompleteProps | null>(null);
	if (completed) {
		return <SendComplete {...completed} />;
	}

	const isInvite = 'slug' in target;
	const isReply = 'rollingPaperId' in target;
	const errorRedirect = isInvite ? getInvitationPath(target.slug) : '/';

	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary
					onReset={reset}
					fallback={
						<RecipientComposeError
							errorRedirect={isReply ? '/me' : errorRedirect}
							redirectOnUnauthorized={isInvite || isReply}
						/>
					}
				>
					<Suspense clientOnly fallback={<RecipientComposeFormSkeleton />}>
						{isReply ? (
							<ReplyComposeFormContent
								onComplete={setCompleted}
								rollingPaperId={target.rollingPaperId}
							/>
						) : (
							<RecipientComposeFormContent onComplete={setCompleted} target={target} />
						)}
					</Suspense>
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	);
}

interface RecipientComposeFormContentProps {
	onComplete: (result: SendCompleteProps) => void;
	target: RecipientTarget;
}

function RecipientComposeFormContent({ target, onComplete }: RecipientComposeFormContentProps) {
	const isInvite = 'slug' in target;
	const recipientQuery = isInvite
		? rollingPaperQueries.inviteRollingPapers(target.slug)
		: rollingPaperQueries.memberRollingPapers(target.memberId);
	const [recipient, currentMember] = useSuspenseQueries({
		queries: [recipientQuery, rollingPaperQueries.myInfo],
	});
	const name = recipient.data.owner.name ?? '알 수 없는 사용자';

	if (!currentMember.data) {
		redirect(isInvite ? getInvitationPath(target.slug) : '/');
	}

	return (
		<ComposeForm
			onComplete={onComplete}
			target={target}
			recipientName={name}
			senderName={currentMember.data.name}
		/>
	);
}

interface ReplyComposeFormContentProps {
	onComplete: (result: SendCompleteProps) => void;
	rollingPaperId: number;
}

function ReplyComposeFormContent({ rollingPaperId, onComplete }: ReplyComposeFormContentProps) {
	const [received, currentMember] = useSuspenseQueries({
		queries: [rollingPaperQueries.received, rollingPaperQueries.myInfo],
	});
	const letter = received.data.rollingPapers.find(
		(paper) => paper.rollingPaperId === rollingPaperId,
	);

	if (!letter?.canReply || !currentMember.data) {
		return <ReturnToInbox />;
	}

	return (
		<ComposeForm
			onComplete={onComplete}
			key={rollingPaperId}
			target={{ rollingPaperId }}
			recipientName={letter.sender.name ?? '알 수 없는 사용자'}
			senderName={currentMember.data.name}
		/>
	);
}

function ReturnToInbox() {
	const router = useRouter();

	useEffect(() => {
		router.replace('/me');
	}, [router]);

	return null;
}

export function RecipientComposeFormSkeleton() {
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

interface RecipientComposeErrorProps {
	errorRedirect: string;
	redirectOnUnauthorized: boolean;
}

function RecipientComposeError({
	errorRedirect,
	redirectOnUnauthorized,
}: RecipientComposeErrorProps) {
	const { error, reset } = useErrorBoundaryFallbackProps();
	const status = getApiErrorStatus(error);
	const isInvalidRecipient = status === 400 || status === 404;
	const shouldRedirect = isInvalidRecipient || (redirectOnUnauthorized && status === 401);

	if (shouldRedirect) {
		if (errorRedirect === '/me') {
			return <ReturnToInbox />;
		}
		redirect(errorRedirect);
	}

	return <RouteError onRetry={reset} />;
}
