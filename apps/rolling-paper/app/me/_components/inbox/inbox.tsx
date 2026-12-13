'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@depromeet/dpm-system';
import { ErrorBoundary, useErrorBoundaryFallbackProps } from '@suspensive/react';
import {
	QueryErrorResetBoundary,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';

import {
	type ReceivedRollingPaper,
	rollingPaperMutations,
	rollingPaperQueries,
} from '@/shared/api/rolling-paper';
import { RouteError } from '@/shared/components';
import { Button, Skeleton } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { useMyInfo } from '@/shared/hooks';
import { InvitationShareTrigger } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/clarity';
import { useAppSessionReady } from '@/shared/webview';
import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import { type InboxLetter, toInboxLetter } from '../../_utils/letters';
import { LetterDetail, type LetterSelection } from '../letter-detail';
import { InboxHeader } from './inbox-header';
import { InboxLetterList } from './inbox-letter-list';

interface InboxProps {
	receivedLetterId?: number;
}

export function Inbox({ receivedLetterId }: InboxProps) {
	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary onReset={reset} fallback={<InboxError />}>
					<InboxContent receivedLetterId={receivedLetterId} />
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	);
}

function InboxContent({ receivedLetterId }: InboxProps) {
	const [selection, setSelection] = useState<LetterSelection | null>(null);
	const [resolvedLetterId, setResolvedLetterId] = useState<number>();
	const markedNotificationLetterId = useRef<number>(undefined);
	const isAppSessionReady = useAppSessionReady();

	const { data: member, isPending: isMemberPending } = useMyInfo(isAppSessionReady);
	const {
		data: received,
		isSuccess: hasReceivedList,
		fetchStatus: receivedFetchStatus,
	} = useQuery({
		...rollingPaperQueries.received,
		enabled: isAppSessionReady,
	});
	const queryClient = useQueryClient();
	const { mutate: markAsRead } = useMutation({
		...rollingPaperMutations.markAsRead,
		onSuccess: async (_, rollingPaperId) => {
			const { queryKey } = rollingPaperQueries.received;
			// 알림 처리에서 취소된 이전 목록을 최신 응답으로 사용하지 않도록 함
			await queryClient.cancelQueries({ queryKey }, { silent: true });
			queryClient.setQueryData(queryKey, (data) => {
				if (!data) {
					return data;
				}

				return {
					...data,
					rollingPapers: data.rollingPapers.map((letter) =>
						letter.rollingPaperId === rollingPaperId ? { ...letter, isNew: false } : letter,
					),
				};
			});
			return queryClient.invalidateQueries({
				queryKey: rollingPaperQueries.myInfo.queryKey,
			});
		},
	});

	const handleSelectLetter = useCallback(
		(letter: InboxLetter, isReceived: boolean) => {
			setSelection({ letter, isReceived });
			const shouldMarkAsRead = isReceived && letter.isNew;
			if (shouldMarkAsRead) {
				markAsRead(letter.id);
			}
		},
		[markAsRead],
	);

	const canResolveNotification =
		receivedLetterId !== undefined &&
		receivedLetterId !== resolvedLetterId &&
		isAppSessionReady &&
		hasReceivedList;
	if (canResolveNotification) {
		const letter = received.rollingPapers.find(
			({ rollingPaperId }) => rollingPaperId === receivedLetterId,
		);
		if (letter || receivedFetchStatus === 'idle') {
			setSelection(letter ? { letter: toInboxLetter(letter), isReceived: true } : null);
			setResolvedLetterId(receivedLetterId);
		}
	}

	useEffect(() => {
		const isNotificationLetter = selection?.isReceived && selection.letter.id === resolvedLetterId;
		if (
			!isNotificationLetter ||
			!selection.letter.isNew ||
			markedNotificationLetterId.current === resolvedLetterId
		) {
			return;
		}
		markedNotificationLetterId.current = resolvedLetterId;
		markAsRead(selection.letter.id);
	}, [markAsRead, resolvedLetterId, selection]);

	const hasResolvedNotification =
		receivedLetterId === undefined || resolvedLetterId === receivedLetterId;
	const isScreenReady =
		isAppSessionReady && !isMemberPending && received !== undefined && hasResolvedNotification;

	useEffect(() => {
		if (isScreenReady) {
			return notifyScreenReady();
		}
	}, [isScreenReady]);

	return (
		<>
			<InboxTabs
				memberName={member?.name}
				isDeeper={member?.isDeeper === true}
				receivedLetters={received?.rollingPapers}
				onSelectLetter={handleSelectLetter}
			/>
			<LetterDetail
				selection={selection}
				memberName={member?.name}
				canViewMemberProfiles={member?.isDeeper === true}
				onClose={() => setSelection(null)}
			/>
		</>
	);
}

interface InboxTabsProps {
	isDeeper: boolean;
	memberName?: string;
	receivedLetters?: ReceivedRollingPaper[];
	onSelectLetter: (letter: InboxLetter, isReceived: boolean) => void;
}

const InboxTabs = memo(function InboxTabs({
	isDeeper,
	memberName,
	receivedLetters,
	onSelectLetter,
}: InboxTabsProps) {
	const searchParams = useSearchParams();
	const shouldOpenSent = searchParams.get('tab') === 'sent' && !searchParams.has('rollingPaperId');
	const [activeTab, setActiveTab] = useState(shouldOpenSent ? 'sent' : 'received');
	const lastVisibleTab = useRef<string | null>(null);
	const isAppSessionReady = useAppSessionReady();
	const { track } = useClarity();

	const { data: sent } = useQuery({
		...rollingPaperQueries.sent,
		enabled: isAppSessionReady,
	});

	const tabs = [
		{
			id: 'received',
			label: '받은 롤페',
			letters: receivedLetters,
			hasUnread: receivedLetters?.some((letter) => letter.isNew) === true,
		},
		{ id: 'sent', label: '보낸 롤페', letters: sent?.rollingPapers },
	];
	const activeLetters = activeTab === 'received' ? receivedLetters : sent?.rollingPapers;
	const shouldShowFooter = Boolean(activeLetters?.length) && memberName !== undefined;
	const visibleTab = isAppSessionReady && activeLetters !== undefined ? activeTab : null;

	useEffect(() => {
		if (lastVisibleTab.current === visibleTab) {
			return;
		}
		lastVisibleTab.current = visibleTab;
		if (visibleTab !== null) {
			track(
				visibleTab === 'received'
					? CLARITY_ACTION_ID.RP_INBOX.RECEIVED_VIEW
					: CLARITY_ACTION_ID.RP_INBOX.SENT_VIEW,
			);
		}
	}, [track, visibleTab]);

	return (
		<div className="relative z-10 flex w-full flex-1 flex-col supports-[-webkit-touch-callout:none]:min-h-0">
			<Tabs
				value={activeTab}
				onValueChange={setActiveTab}
				className="grow supports-[-webkit-touch-callout:none]:flex supports-[-webkit-touch-callout:none]:min-h-0 supports-[-webkit-touch-callout:none]:flex-col"
			>
				<InboxHeader memberName={memberName}>
					<div className="px-4 py-2">
						<TabsList aria-label="내 롤링페이퍼" className="bg-rp-night-800 h-12 rounded-xl p-1">
							{tabs.map(({ id, label, letters, hasUnread }) => (
								<TabsTrigger
									key={id}
									value={id}
									className="group text-rp-label-night-accent data-[state=active]:bg-rp-night-950 data-[state=active]:text-rp-label-night min-h-0 min-w-0 gap-0.5 rounded-lg border-b-0 font-normal data-[state=active]:font-bold forced-colors:data-[state=active]:outline"
								>
									{label}
									{letters ? (
										<span className="relative group-data-[state=active]:leading-[normal] group-data-[state=inactive]:font-semibold">
											{letters.length.toLocaleString('ko-KR')}
											{hasUnread ? (
												<span className="bg-rp-red absolute top-0 -right-1.5 size-1 rounded-full group-data-[state=inactive]:top-1 group-data-[state=inactive]:bg-[#ff4662] group-data-[state=inactive]:opacity-60">
													<span className="sr-only">새 롤링페이퍼 있음</span>
												</span>
											) : null}
										</span>
									) : null}
								</TabsTrigger>
							))}
						</TabsList>
					</div>
				</InboxHeader>
				{tabs.map(({ id, letters }) => (
					<TabsContent
						key={id}
						value={id}
						forceMount={letters?.length === 0 ? true : undefined}
						className="min-h-0 flex-col data-[state=active]:flex data-[state=inactive]:hidden supports-[-webkit-touch-callout:none]:overflow-y-auto supports-[-webkit-touch-callout:none]:overscroll-y-contain"
					>
						{letters ? (
							<InboxLetterList
								letters={letters}
								isReceived={id === 'received'}
								memberName={memberName}
								onSelectLetter={onSelectLetter}
							/>
						) : (
							<InboxLetterListSkeleton />
						)}
					</TabsContent>
				))}
			</Tabs>
			{shouldShowFooter ? (
				<AppLayout.Footer className="bg-(image:--background-image-rp-footer-night) pt-5">
					{isDeeper ? (
						<Button asChild variant="gradient">
							<Link href="/members">다른 디퍼 찾아보기</Link>
						</Button>
					) : (
						<InvitationShareTrigger>
							<Button type="button" variant="gradient">
								초대장 보내기
							</Button>
						</InvitationShareTrigger>
					)}
				</AppLayout.Footer>
			) : null}
		</div>
	);
});

function InboxLetterListSkeleton() {
	return (
		<div className="grid grid-cols-2 gap-3 py-5 pr-4.75 pl-4" aria-busy="true">
			{[1, 2, 3, 4].map((card) => (
				<Skeleton key={card} className="bg-rp-navy -m-[0.75px] aspect-square rounded-[1.25rem]" />
			))}
		</div>
	);
}

function InboxError() {
	const { reset } = useErrorBoundaryFallbackProps();

	useEffect(() => notifyScreenReady(), []);

	return <RouteError onRetry={reset} />;
}
