'use client';

import { memo, useCallback, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@depromeet/dpm-system';
import { ErrorBoundary, useErrorBoundaryFallbackProps } from '@suspensive/react';
import {
	QueryErrorResetBoundary,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query';

import { rollingPaperMutations, rollingPaperQueries } from '@/shared/api/rolling-paper';
import { RouteError } from '@/shared/components';
import { Button, Skeleton } from '@/shared/components/ui';
import { useMyInfo } from '@/shared/hooks';
import { InvitationShareBottomSheet } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';

import { type InboxLetter, toInboxLetter } from '../../_utils/letters';
import { LetterDetail, type LetterSelection } from '../letter-detail';
import { InboxHeader } from './inbox-header';
import { InboxLetterList } from './inbox-letter-list';

export function Inbox() {
	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary onReset={reset} fallback={<InboxError />}>
					<InboxContent />
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	);
}

function InboxContent() {
	const [selection, setSelection] = useState<LetterSelection | null>(null);

	const { data: member } = useMyInfo();
	const queryClient = useQueryClient();
	const { mutate: markAsRead } = useMutation({
		...rollingPaperMutations.markAsRead,
		onSuccess: async (_, rollingPaperId) => {
			const { queryKey } = rollingPaperQueries.received;
			await queryClient.cancelQueries({ queryKey });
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
			return queryClient.invalidateQueries({ queryKey: rollingPaperQueries.myInfo.queryKey });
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

	return (
		<>
			<InboxTabs memberName={member?.name} onSelectLetter={handleSelectLetter} />
			<LetterDetail
				selection={selection}
				memberName={member?.name}
				onClose={() => setSelection(null)}
			/>
		</>
	);
}

interface InboxTabsProps {
	memberName?: string;
	onSelectLetter: (letter: InboxLetter, isReceived: boolean) => void;
}

const InboxTabs = memo(function InboxTabs({ memberName, onSelectLetter }: InboxTabsProps) {
	const [activeTab, setActiveTab] = useState('received');

	const { data: received } = useQuery(rollingPaperQueries.received);
	const { data: sent } = useQuery(rollingPaperQueries.sent);

	const tabs = [
		{ id: 'received', label: '받은 롤페', letters: received?.rollingPapers },
		{ id: 'sent', label: '보낸 롤페', letters: sent?.rollingPapers },
	];
	const activeLetters = activeTab === 'received' ? received?.rollingPapers : sent?.rollingPapers;
	const shouldShowShareFooter = Boolean(activeLetters?.length) && memberName !== undefined;

	return (
		<div className="relative z-10 flex w-full flex-1 flex-col supports-[-webkit-touch-callout:none]:min-h-0">
			<Tabs
				value={activeTab}
				onValueChange={setActiveTab}
				className="grow supports-[-webkit-touch-callout:none]:flex supports-[-webkit-touch-callout:none]:min-h-0 supports-[-webkit-touch-callout:none]:flex-col"
			>
				<InboxHeader memberName={memberName}>
					<div className="px-4 py-2">
						<TabsList
							aria-label="내 롤링페이퍼"
							className="bg-rp-background-night-raised h-12 rounded-xl p-1"
						>
							{tabs.map(({ id, label, letters }) => (
								<TabsTrigger
									key={id}
									value={id}
									className="text-rp-label-night-accent data-[state=active]:bg-rp-sora data-[state=active]:text-rp-label-on-sora min-h-0 min-w-0 gap-0.5 rounded-lg border-b-0 font-normal data-[state=active]:font-bold forced-colors:data-[state=active]:outline"
								>
									{label}
									{letters ? <span className="font-semibold">{letters.length}</span> : null}
								</TabsTrigger>
							))}
						</TabsList>
					</div>
				</InboxHeader>
				{tabs.map(({ id, letters }) => (
					<TabsContent
						key={id}
						value={id}
						className="min-h-0 flex-col data-[state=active]:flex supports-[-webkit-touch-callout:none]:overflow-y-auto supports-[-webkit-touch-callout:none]:overscroll-y-contain"
					>
						{letters ? (
							<InboxLetterList
								letters={letters.map(toInboxLetter)}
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
			{shouldShowShareFooter ? (
				<AppLayout.Footer className="pt-5 [--rp-wide-background-image:var(--background-image-rp-footer-night)]">
					<InvitationShareBottomSheet memberName={memberName}>
						<Button type="button" variant="gradient">
							나도 초대장 보내기
						</Button>
					</InvitationShareBottomSheet>
				</AppLayout.Footer>
			) : null}
		</div>
	);
});

function InboxLetterListSkeleton() {
	return (
		<div className="grid grid-cols-2 gap-3 py-5 pr-[19px] pl-4" aria-busy="true">
			{[1, 2, 3, 4].map((card) => (
				<Skeleton key={card} className="bg-rp-navy -m-[0.75px] aspect-square rounded-[1.25rem]" />
			))}
		</div>
	);
}

function InboxError() {
	const { reset } = useErrorBoundaryFallbackProps();
	return <RouteError onRetry={reset} />;
}
