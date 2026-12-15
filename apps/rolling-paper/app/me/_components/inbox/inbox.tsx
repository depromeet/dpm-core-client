'use client';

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

import { getApiErrorStatus } from '@/shared/api';
import {
	type ReceivedRollingPaper,
	type SentRollingPaper,
	rollingPaperMutations,
	rollingPaperQueries,
} from '@/shared/api/rolling-paper';
import { RouteError } from '@/shared/components';
import { ErrorNotice } from '@/shared/components/error-notice';
import { Button, Skeleton } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { useMyInfo } from '@/shared/hooks';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/clarity';
import { useAppSessionReady } from '@/shared/webview';
import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import { type InboxLetter, toInboxLetter } from '../../_utils/letters';
import { InboxLetterDetail, type LetterSelection } from '../letter-detail';
import { InboxAction } from './inbox-action';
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
	const searchParams = useSearchParams();
	const shouldOpenSent = searchParams.get('tab') === 'sent' && !searchParams.has('rollingPaperId');
	const [selection, setSelection] = useState<LetterSelection | null>(null);
	const [resolvedLetterId, setResolvedLetterId] = useState<number>();
	const markedNotificationLetterId = useRef<number>(undefined);
	const isAppSessionReady = useAppSessionReady();

	const myInfo = useMyInfo({ enabled: isAppSessionReady });
	const received = useQuery({
		...rollingPaperQueries.received,
		enabled: isAppSessionReady,
		throwOnError: false,
	});
	const sent = useQuery({
		...rollingPaperQueries.sent,
		enabled: isAppSessionReady,
		throwOnError: false,
	});
	const accessDenied =
		myInfo.isGuest ||
		[myInfo.error, received.error, sent.error].some((error) => {
			const status = getApiErrorStatus(error);
			return status === 401 || status === 403;
		});
	const member = myInfo.isMemberError ? undefined : myInfo.data;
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
		(letter: InboxLetter, isReceived: boolean, trigger: HTMLButtonElement) => {
			setSelection({ letter, isReceived, trigger });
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
		!accessDenied &&
		received.data !== undefined;
	if (canResolveNotification) {
		const letter = received.data.rollingPapers.find(
			({ rollingPaperId }) => rollingPaperId === receivedLetterId,
		);
		if (letter || received.fetchStatus === 'idle') {
			setSelection(letter ? { letter: toInboxLetter(letter), isReceived: true } : null);
			setResolvedLetterId(receivedLetterId);
		}
	}

	useEffect(() => {
		const isNotificationLetter = selection?.isReceived && selection.letter.id === resolvedLetterId;
		if (
			accessDenied ||
			!isNotificationLetter ||
			!selection.letter.isNew ||
			markedNotificationLetterId.current === resolvedLetterId
		) {
			return;
		}
		markedNotificationLetterId.current = resolvedLetterId;
		markAsRead(selection.letter.id);
	}, [accessDenied, markAsRead, resolvedLetterId, selection]);

	const hasResolvedNotification =
		receivedLetterId === undefined || resolvedLetterId === receivedLetterId || received.isError;
	const initialList = shouldOpenSent ? sent : received;
	const isScreenReady =
		isAppSessionReady &&
		(accessDenied || (!myInfo.isPending && !initialList.isPending && hasResolvedNotification));

	useEffect(() => {
		if (isScreenReady) {
			return notifyScreenReady();
		}
	}, [isScreenReady]);

	if (accessDenied) {
		return <RouteError />;
	}

	return (
		<>
			<InboxTabs
				initialTab={shouldOpenSent ? 'sent' : 'received'}
				memberName={member?.name}
				isDeeper={member?.isDeeper === true}
				receivedLetters={received.data?.rollingPapers}
				sentLetters={sent.data?.rollingPapers}
				retryMember={myInfo.isMemberError ? myInfo.refetch : undefined}
				retryReceived={received.isLoadingError ? received.refetch : undefined}
				retrySent={sent.isLoadingError ? sent.refetch : undefined}
				onSelectLetter={handleSelectLetter}
			/>
			{selection ? (
				<InboxLetterDetail
					key={selection.letter.id}
					selection={selection}
					memberName={member?.name}
					canViewMemberProfiles={member?.isDeeper === true}
					onCloseComplete={() => setSelection(null)}
				/>
			) : null}
		</>
	);
}

interface InboxTabsProps {
	initialTab: 'received' | 'sent';
	isDeeper: boolean;
	memberName?: string;
	receivedLetters?: ReceivedRollingPaper[];
	sentLetters?: SentRollingPaper[];
	retryMember?: () => void;
	retryReceived?: () => void;
	retrySent?: () => void;
	onSelectLetter: (letter: InboxLetter, isReceived: boolean, trigger: HTMLButtonElement) => void;
}

const InboxTabs = memo(function InboxTabs({
	initialTab,
	isDeeper,
	memberName,
	receivedLetters,
	sentLetters,
	retryMember,
	retryReceived,
	retrySent,
	onSelectLetter,
}: InboxTabsProps) {
	const [activeTab, setActiveTab] = useState<string>(initialTab);
	const lastVisibleTab = useRef<string | null>(null);
	const isAppSessionReady = useAppSessionReady();
	const { track } = useClarity();

	const tabs = [
		{
			id: 'received',
			label: '받은 롤페',
			letters: receivedLetters,
			retry: retryReceived,
			hasUnread: receivedLetters?.some((letter) => letter.isNew) === true,
		},
		{ id: 'sent', label: '보낸 롤페', letters: sentLetters, retry: retrySent },
	];
	const activeLetters = activeTab === 'received' ? receivedLetters : sentLetters;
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
				<InboxHeader showShare={!isDeeper && memberName !== undefined}>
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
				{retryMember ? (
					<div className="flex items-center justify-center gap-3 px-4 py-2 text-sm">
						내 정보를 불러오지 못했어요
						<button type="button" className="underline" onClick={() => retryMember()}>
							다시 시도
						</button>
					</div>
				) : null}
				{tabs.map(({ id, label, letters, retry }) => (
					<TabsContent
						key={id}
						value={id}
						forceMount={letters?.length === 0 ? true : undefined}
						className="min-h-0 flex-col data-[state=active]:flex data-[state=inactive]:hidden supports-[-webkit-touch-callout:none]:overflow-y-auto supports-[-webkit-touch-callout:none]:overscroll-y-contain"
					>
						{letters ? (
							<InboxLetterList
								isDeeper={isDeeper}
								letters={letters}
								isReceived={id === 'received'}
								memberName={memberName}
								onSelectLetter={onSelectLetter}
							/>
						) : (
							<InboxLetterListFallback label={label} onRetry={retry} />
						)}
					</TabsContent>
				))}
			</Tabs>
			{shouldShowFooter ? (
				<AppLayout.Footer className="bg-(image:--background-image-rp-footer-night) pt-5">
					<InboxAction isDeeper={isDeeper} isReceived={activeTab === 'received'} />
				</AppLayout.Footer>
			) : null}
		</div>
	);
});

interface InboxLetterListFallbackProps {
	label: string;
	onRetry?: () => void;
}

function InboxLetterListFallback({ label, onRetry }: InboxLetterListFallbackProps) {
	if (onRetry) {
		return (
			<>
				<ErrorNotice heading="h2" title={`${label}를 불러오지 못했어요`} className="my-auto pt-5" />
				<AppLayout.Footer className="bg-(image:--background-image-rp-footer-night) pt-5">
					<Button type="button" variant="gradient" onClick={() => onRetry()}>
						다시 시도
					</Button>
				</AppLayout.Footer>
			</>
		);
	}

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
