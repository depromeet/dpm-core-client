'use client';

import Link from 'next/link';
import { type MouseEvent, type RefObject, useCallback } from 'react';
import { Txt } from '@depromeet/dpm-system';

import type { RollingPaperPageItem } from '@/shared/api/rolling-paper';
import { ChevronLeft } from '@/shared/components/icons';
import { Button, Dialog, DialogClose, DialogTitle } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';
import {
	formatElapsedTime,
	LetterDialogContent,
	type LetterPaper,
	LetterPaperCard,
} from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import { useRecipientWriteHref } from './recipient-write-href';

interface RecipientLetterDetailProps {
	letter: RollingPaperPageItem;
	paper: LetterPaper;
	sender: string;
	recipient: string;
	triggerRef: RefObject<HTMLButtonElement | null>;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

const letterPaperMotionClassName =
	'motion-safe:animate-in motion-safe:duration-300 motion-safe:ease-out motion-safe:group-data-[state=closed]:animate-out motion-safe:group-data-[state=closed]:duration-250 motion-safe:group-data-[state=closed]:ease-in-out';
// 닫을 때 CTA는 편지보다 먼저 빠르게 사라진다.
const ctaExitClassName =
	'motion-safe:group-data-[state=closed]:animate-out motion-safe:group-data-[state=closed]:fade-out-0 motion-safe:group-data-[state=closed]:duration-60 motion-safe:group-data-[state=closed]:fill-mode-forwards';

// 편지지가 누른 카드 자리·크기·기울기에서 커지고, 닫을 때 그 자리로 돌아가도록 시작·끝 값을 맞춘다.
const letterPaperMotionPhases = ['enter', 'exit'] as const;
const letterPaperMotionProperties = ['translate-x', 'translate-y', 'scale', 'rotate'] as const;

function syncLetterPaperOrigin(paper: HTMLElement, trigger: HTMLElement) {
	// 이전 값이 변환에 반영된 채로 재지 않도록 먼저 비운다.
	for (const phase of letterPaperMotionPhases) {
		for (const property of letterPaperMotionProperties) {
			paper.style.removeProperty(`--tw-${phase}-${property}`);
		}
	}

	const paperRect = paper.getBoundingClientRect();
	const triggerRect = trigger.getBoundingClientRect();
	const x = `${triggerRect.left + triggerRect.width / 2 - (paperRect.left + paperRect.width / 2)}px`;
	const y = `${triggerRect.top + triggerRect.height / 2 - (paperRect.top + paperRect.height / 2)}px`;
	const scale = String(trigger.offsetWidth / paper.offsetWidth);
	const rotate = trigger.parentElement?.style.rotate || '0deg';

	for (const phase of letterPaperMotionPhases) {
		paper.style.setProperty(`--tw-${phase}-translate-x`, x);
		paper.style.setProperty(`--tw-${phase}-translate-y`, y);
		paper.style.setProperty(`--tw-${phase}-scale`, scale);
		paper.style.setProperty(`--tw-${phase}-rotate`, rotate);
	}
}

export function RecipientLetterDetail({
	letter,
	paper,
	sender,
	recipient,
	triggerRef,
	open,
	onOpenChange,
}: RecipientLetterDetailProps) {
	const writeHref = useRecipientWriteHref();
	const { content, createdAt, visibility } = letter;
	const isPrivate = visibility === 'PRIVATE';

	const handleBackgroundClick = ({ currentTarget, target }: MouseEvent<HTMLDivElement>) => {
		if (target === currentTarget) {
			onOpenChange(false);
		}
	};

	// 포털 안 편지지가 화면에 붙는 순간 한 번 재서, 첫 프레임부터 카드 자리에서 시작한다.
	const syncPaperFrame = useCallback(
		(frame: HTMLDivElement | null) => {
			const letterCard = frame?.querySelector<HTMLElement>('[data-letter-card]');
			const trigger = triggerRef.current;
			if (letterCard && trigger) {
				syncLetterPaperOrigin(letterCard, trigger);
			}
		},
		[triggerRef],
	);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<LetterDialogContent
				overlayClassName="motion-safe:data-[state=open]:fade-in-0! motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=closed]:animate-out! motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:duration-250"
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					triggerRef.current?.focus({ preventScroll: true });
				}}
				showCloseButton={false}
				aria-describedby={undefined}
				className="text-rp-label-night motion-safe:data-[state=open]:zoom-in-100 group motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:zoom-out-100 inset-0 right-(--removed-body-scroll-bar-size,0px) mx-auto flex max-h-none w-auto max-w-lg translate-none flex-col gap-0 overflow-hidden rounded-none bg-transparent p-0 shadow-none motion-safe:data-[state=closed]:duration-250 motion-safe:data-[state=open]:duration-300"
			>
				<DialogTitle className="sr-only">{sender}님이 쓴 롤링페이퍼</DialogTitle>
				<AppLayout.Header
					sticky={false}
					leftAddon={
						<DialogClose asChild>
							<button
								type="button"
								aria-label="상세 닫기"
								className="text-rp-label-night-assistive relative after:absolute after:-inset-2.5"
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
					<article className="pointer-events-none my-auto flex w-full shrink-0 flex-col gap-8 px-4 pt-[max(0rem,calc(var(--spacing-safe-area-bottom)-var(--spacing-safe-area-top)))] pb-[calc(3rem+max(var(--spacing-safe-area-top),var(--spacing-safe-area-bottom)))]">
						<div ref={syncPaperFrame} className="mx-5 flex min-w-0 flex-col gap-3">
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
								className={cn('pointer-events-auto', letterPaperMotionClassName)}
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
							<Link className={cn('pointer-events-auto', ctaExitClassName)} href={writeHref}>
								{recipient}님에게 롤링페이퍼 쓰기
							</Link>
						</Button>
					</article>
				</div>
			</LetterDialogContent>
		</Dialog>
	);
}
