import Link from 'next/link';
import type { MouseEvent } from 'react';
import { useEffect, useRef } from 'react';
import { Txt, toast } from '@depromeet/dpm-system';

import { ChevronLeft } from '@/shared/components/icons';
import { Button, Dialog, DialogClose, DialogTitle } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/rolling-paper-clarity-adapter';
import {
	formatElapsedTime,
	LetterDialogContent,
	LetterPaperCard,
	MemberRouteFrom,
} from '@/shared/rolling-paper';

import type { InboxLetter } from '../../_utils/letters';
import { ReportSheet } from './report-sheet';

const inboxAction = CLARITY_ACTION_ID.RP_INBOX;

export interface LetterSelection {
	letter: InboxLetter;
	isReceived: boolean;
}

interface LetterDetailContentProps {
	selection: LetterSelection;
	memberName?: string;
	canViewMemberProfiles: boolean;
	onReport: () => void;
}

interface LetterDetailProps {
	selection: LetterSelection | null;
	memberName?: string;
	canViewMemberProfiles: boolean;
	onClose: () => void;
}

export function LetterDetail({
	selection,
	memberName,
	canViewMemberProfiles,
	onClose,
}: LetterDetailProps) {
	const handleReport = () => {
		onClose();
		toast.success('신고가 완료됐어요', {
			position: 'bottom-center',
			style: { marginBottom: '7rem' },
		});
	};

	const handleBackgroundClick = ({ target, currentTarget }: MouseEvent<HTMLDivElement>) => {
		if (target === currentTarget) {
			onClose();
		}
	};

	return (
		<Dialog
			open={selection !== null}
			onOpenChange={(open) => {
				if (!open) {
					onClose();
				}
			}}
		>
			<LetterDialogContent
				showCloseButton={false}
				aria-describedby={undefined}
				className="text-rp-label-night motion-safe:data-[state=open]:zoom-in-100 inset-0 right-(--removed-body-scroll-bar-size,0px) mx-auto flex max-h-none w-auto max-w-lg translate-none flex-col gap-0 overflow-hidden rounded-none bg-transparent p-0 shadow-none motion-safe:data-[state=closed]:animate-none!"
			>
				<DialogTitle className="sr-only">롤링페이퍼 상세</DialogTitle>
				<AppLayout.Header
					sticky={false}
					leftAddon={
						<DialogClose asChild>
							<button
								type="button"
								aria-label="상세 닫기"
								className="text-rp-label-night-assistive"
							>
								<ChevronLeft />
							</button>
						</DialogClose>
					}
				>
					<AppLayout.Header.Title>내 롤링페이퍼</AppLayout.Header.Title>
				</AppLayout.Header>
				<div
					className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
					onClick={handleBackgroundClick}
				>
					{selection ? (
						<LetterDetailContent
							selection={selection}
							memberName={memberName}
							canViewMemberProfiles={canViewMemberProfiles}
							onReport={handleReport}
						/>
					) : null}
				</div>
			</LetterDialogContent>
		</Dialog>
	);
}

function LetterDetailContent({
	selection,
	memberName = '나',
	canViewMemberProfiles,
	onReport,
}: LetterDetailContentProps) {
	const { track } = useClarity();
	const lastOpenedReceivedLetterId = useRef<number | null>(null);
	const { letter, isReceived } = selection;
	const { authorMemberId, counterpartName, message, paper, sentAt, isSecret } = letter;
	const sender = isReceived ? counterpartName : memberName;
	const recipient = isReceived ? memberName : counterpartName;
	const openedReceivedLetterId = isReceived ? letter.id : null;
	const authorHref =
		isReceived && canViewMemberProfiles && authorMemberId !== null
			? `/members/${authorMemberId}?from=${MemberRouteFrom.Me}`
			: null;

	useEffect(() => {
		if (lastOpenedReceivedLetterId.current === openedReceivedLetterId) {
			return;
		}
		lastOpenedReceivedLetterId.current = openedReceivedLetterId;
		if (openedReceivedLetterId !== null) {
			track(inboxAction.HIGHLIGHT_OPEN);
		}
	}, [openedReceivedLetterId, track]);

	return (
		<article className="pointer-events-none mx-auto my-auto flex w-full shrink-0 flex-col items-center gap-8 px-4 pt-[max(0rem,calc(0.5rem-var(--spacing-safe-area-top)))] pb-[max(3.5rem,calc(3rem+var(--spacing-safe-area-top)))]">
			<div className="flex w-full flex-col gap-3 px-5">
				<div className="pointer-events-auto flex items-center justify-end gap-1.5 text-xs/4">
					<time dateTime={sentAt}>{formatElapsedTime(sentAt)}</time>
					<span aria-hidden="true" className="h-3.5 w-px bg-white/45" />
					<span>{isSecret ? '비밀' : '전체 공개'}</span>
				</div>
				<LetterPaperCard
					recipient={recipient}
					sender={
						authorHref ? (
							<Link
								href={authorHref}
								className="hover:underline focus-visible:underline"
								onClick={() => track(inboxAction.AUTHOR_CLICK)}
							>
								{sender}
							</Link>
						) : (
							sender
						)
					}
					paper={paper}
					className="pointer-events-auto"
					priority={false}
				>
					<Txt
						variant="body2"
						className="drop-shadow-rp-letter min-h-0 flex-1 overflow-y-auto overscroll-y-contain wrap-break-word whitespace-pre-wrap"
					>
						{message}
					</Txt>
				</LetterPaperCard>
			</div>
			{isReceived ? (
				<div className="flex w-full flex-col items-center gap-4">
					{letter.canReply ? (
						<Button asChild variant="gradient">
							<Link
								href={`/me/reply/${letter.id}`}
								className="pointer-events-auto w-full"
								onClick={() => track(inboxAction.REPLY_CLICK)}
							>
								{sender}님에게 이어서 답장하기
							</Link>
						</Button>
					) : null}
					<ReportSheet rollingPaperId={letter.id} onReport={onReport} />
				</div>
			) : null}
		</article>
	);
}
