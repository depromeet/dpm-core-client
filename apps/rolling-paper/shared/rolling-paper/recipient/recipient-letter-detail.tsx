'use client';

import Link from 'next/link';
import { type MouseEvent, useState } from 'react';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	Txt,
} from '@depromeet/dpm-system';

import type { RollingPaperPageItem } from '@/shared/api/rolling-paper';
import { ChevronLeft } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';
import {
	formatElapsedTime,
	LetterDialogOverlay,
	type LetterPaper,
	LetterPaperCard,
} from '@/shared/rolling-paper';

import { useRecipientWriteHref } from './recipient-write-href';

interface RecipientLetterDetailProps {
	letter: RollingPaperPageItem;
	paper: LetterPaper;
	sender: string;
	recipient: string;
}

export function RecipientLetterDetail({
	letter,
	paper,
	sender,
	recipient,
}: RecipientLetterDetailProps) {
	const [isOpen, setIsOpen] = useState(false);
	const writeHref = useRecipientWriteHref();
	const { content, createdAt, visibility } = letter;
	const isPrivate = visibility === 'PRIVATE';

	const handleBackgroundClick = ({ currentTarget, target }: MouseEvent<HTMLDivElement>) => {
		if (target === currentTarget) {
			setIsOpen(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogTrigger asChild>
				<button
					type="button"
					aria-label={`${sender}님이 쓴 ${isPrivate ? '비밀 ' : ''}롤링페이퍼 상세 보기`}
					className="focus-visible:outline-rp-sora absolute inset-0 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-2"
				/>
			</DialogTrigger>
			<LetterDialogOverlay />
			<DialogContent
				data-rp-recipient-detail=""
				showOverlay={false}
				showCloseButton={false}
				aria-describedby={undefined}
				className="text-rp-label-night motion-safe:data-[state=open]:zoom-in-100 inset-0 right-(--removed-body-scroll-bar-size,0px) mx-auto flex max-h-none w-auto max-w-lg translate-none flex-col gap-0 overflow-hidden rounded-none bg-transparent p-0 shadow-none motion-safe:data-[state=closed]:animate-none!"
			>
				<DialogTitle className="sr-only">{sender}님이 쓴 롤링페이퍼</DialogTitle>
				<AppLayout.Header
					sticky={false}
					className="bg-rp-editor-top pointer-events-none absolute inset-x-0 top-0 z-10 supports-[-webkit-touch-callout:none]:fixed"
					leftAddon={
						<DialogClose asChild>
							<button
								type="button"
								aria-label="상세 닫기"
								className="text-rp-label-night-assistive pointer-events-auto relative after:absolute after:-inset-2.5"
							>
								<ChevronLeft aria-hidden="true" />
							</button>
						</DialogClose>
					}
				>
					<AppLayout.Header.Title className="max-w-[calc(100%-6rem)] truncate">
						{recipient}님의 롤링페이퍼
					</AppLayout.Header.Title>
				</AppLayout.Header>
				<div
					className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
					onClick={handleBackgroundClick}
				>
					<article className="pointer-events-none my-auto flex w-full shrink-0 flex-col gap-8 px-4 py-[calc(3rem+max(var(--spacing-safe-area-top),var(--spacing-safe-area-bottom)))]">
						<div className="mx-5 flex min-w-0 flex-col gap-3">
							<div className="flex items-center justify-end gap-1.5 text-xs/4">
								{createdAt && (
									<>
										<time dateTime={createdAt}>{formatElapsedTime(createdAt)}</time>
										<span aria-hidden="true" className="h-3.5 w-px bg-white/45" />
									</>
								)}
								<span>{isPrivate ? '비밀' : '전체 공개'}</span>
							</div>
							<LetterPaperCard
								recipient={recipient}
								sender={sender}
								paper={paper}
								className="pointer-events-auto"
							>
								<Txt
									variant="body2"
									className="drop-shadow-rp-letter min-h-0 flex-1 overflow-y-auto wrap-break-word whitespace-pre-wrap"
								>
									{content}
								</Txt>
							</LetterPaperCard>
						</div>
						<Button asChild variant="gradient">
							<Link className="pointer-events-auto" href={writeHref}>
								{recipient}님에게 롤링페이퍼 쓰기
							</Link>
						</Button>
					</article>
				</div>
				<div aria-hidden="true" data-rp-recipient-detail-bottom="" className="hidden" />
			</DialogContent>
		</Dialog>
	);
}
