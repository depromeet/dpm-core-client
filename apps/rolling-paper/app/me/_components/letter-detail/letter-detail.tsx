'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import { Dialog, DialogClose, DialogContent, DialogTitle, Txt, toast } from '@depromeet/dpm-system';

import { ChevronLeft } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';
import {
	formatElapsedTime,
	LetterDialogOverlay,
	LetterPaperCard,
	MemberRouteFrom,
} from '@/shared/rolling-paper';

import { type InboxLetter, myName } from '../../_data/letters';
import { ReportSheet } from './report-sheet';

export interface LetterSelection {
	letter: InboxLetter;
	isReceived: boolean;
}

interface LetterDetailContentProps {
	selection: LetterSelection;
	onReport: () => void;
}

interface LetterDetailProps {
	selection: LetterSelection | null;
	onClose: () => void;
}

export function LetterDetail({ selection, onClose }: LetterDetailProps) {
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
			<LetterDialogOverlay />
			<DialogContent
				data-rp-inbox-detail=""
				showOverlay={false}
				showCloseButton={false}
				aria-describedby={undefined}
				className="text-rp-label-night motion-safe:data-[state=open]:zoom-in-100 inset-0 right-(--removed-body-scroll-bar-size,0px) mx-auto flex max-h-none w-auto max-w-lg translate-none flex-col gap-0 overflow-hidden rounded-none bg-transparent p-0 shadow-none motion-safe:data-[state=closed]:animate-none!"
			>
				<DialogTitle className="sr-only">롤링페이퍼 상세</DialogTitle>
				<AppLayout.Header
					className="bg-rp-editor-top pointer-events-none absolute inset-x-0 top-0 z-10 supports-[-webkit-touch-callout:none]:fixed [&>div]:pointer-events-auto"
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
					{selection ? <LetterDetailContent selection={selection} onReport={handleReport} /> : null}
				</div>
			</DialogContent>
		</Dialog>
	);
}

function LetterDetailContent({ selection, onReport }: LetterDetailContentProps) {
	const { letter, isReceived } = selection;
	const { counterpart, message, paper, sentAt, isSecret } = letter;
	const sender = isReceived ? counterpart.name : myName;
	const recipient = isReceived ? myName : counterpart.name;

	return (
		<article className="pointer-events-none mx-auto my-auto flex w-full shrink-0 flex-col items-center gap-8 px-4 py-[max(3.5rem,calc(3rem+var(--spacing-safe-area-top)))]">
			<div className="flex w-full flex-col gap-3 px-5">
				<div className="pointer-events-auto flex items-center justify-end gap-1.5 text-xs/4">
					<time dateTime={sentAt}>{formatElapsedTime(sentAt)}</time>
					<span aria-hidden="true" className="h-3.5 w-px bg-white/45" />
					<span>{isSecret ? '비밀' : '전체 공개'}</span>
				</div>
				<LetterPaperCard
					recipient={recipient}
					sender={sender}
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
					<Button asChild variant="gradient">
						<Link
							href={`/members/${counterpart.id}/write?from=${MemberRouteFrom.Me}`}
							className="pointer-events-auto w-full"
						>
							{sender}님에게 이어서 답장하기
						</Link>
					</Button>
					<ReportSheet onReport={onReport} />
				</div>
			) : null}
		</article>
	);
}
