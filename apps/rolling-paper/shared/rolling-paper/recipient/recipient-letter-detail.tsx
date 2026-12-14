'use client';

import Link from 'next/link';
import { type MouseEvent, type RefObject, useCallback, useRef } from 'react';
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

import motion from './recipient-letter-detail.module.css';
import { useRecipientWriteHref } from './recipient-write-href';

const paperBackgrounds = {
	holly: 'bg-rp-paper-a',
	bells: 'bg-rp-paper-b',
	tree: 'bg-rp-paper-c',
	snowman: 'bg-rp-paper-d',
} satisfies Record<LetterPaper, string>;

function preparePaperBackground(card: HTMLElement, trigger: HTMLElement) {
	const paper = card.querySelector('img');
	if (!paper || (paper.complete && paper.naturalWidth > 0)) {
		return;
	}

	// 상세 이미지가 늦게 도착하면 목록에서 이미 표시한 같은 편지지를 먼저 사용함
	const preview = trigger.parentElement?.querySelector('img');
	if (preview?.naturalWidth) {
		card.style.backgroundImage = `url("${preview.currentSrc}")`;
	}
}

function getCardTransform(paper: HTMLElement, trigger: HTMLElement) {
	const paperRect = paper.getBoundingClientRect();
	const triggerRect = trigger.getBoundingClientRect();
	const x = triggerRect.left + triggerRect.width / 2 - (paperRect.left + paperRect.width / 2);
	const y = triggerRect.top + triggerRect.height / 2 - (paperRect.top + paperRect.height / 2);
	const scale = trigger.offsetWidth / paper.offsetWidth;
	const rotate = trigger.parentElement?.style.rotate || '0deg';

	return `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate})`;
}

interface RecipientLetterDetailProps {
	letter: RollingPaperPageItem;
	paper: LetterPaper;
	sender: string;
	recipient: string;
	triggerRef: RefObject<HTMLButtonElement | null>;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onCloseComplete: () => void;
}

export function RecipientLetterDetail({
	letter,
	paper,
	sender,
	recipient,
	triggerRef,
	open,
	onOpenChange,
	onCloseComplete,
}: RecipientLetterDetailProps) {
	const openingMotion = useRef<Animation | null>(null);

	const writeHref = useRecipientWriteHref();
	const { content, createdAt, visibility } = letter;
	const isPrivate = visibility === 'PRIVATE';

	const handleBackgroundClick = ({ currentTarget, target }: MouseEvent<HTMLDivElement>) => {
		if (target === currentTarget) {
			onOpenChange(false);
		}
	};

	const handleCloseAutoFocus = (event: Event) => {
		event.preventDefault();
		if (!open) {
			triggerRef.current?.focus({ preventScroll: true });
			onCloseComplete();
		}
	};

	const animatePaper = useCallback(
		(frame: HTMLDivElement | null) => {
			const letterCard = frame?.querySelector<HTMLElement>('[data-letter-card]');
			const trigger = triggerRef.current;
			if (!letterCard || !trigger) {
				return;
			}

			if (open) {
				preparePaperBackground(letterCard, trigger);
			}

			const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			if (prefersReducedMotion) {
				return;
			}

			if (open) {
				openingMotion.current?.cancel();
				const origin = getCardTransform(letterCard, trigger);
				openingMotion.current = letterCard.animate(
					{ transform: [origin, 'none'] },
					{ duration: 300, easing: 'ease-out' },
				);
				return;
			}

			// 열기 도중 닫아도 현재 위치에서 이어지도록 변환을 저장한 뒤 스크롤이 반영된 위치를 다시 측정함
			const current = getComputedStyle(letterCard).transform;
			openingMotion.current?.cancel();
			openingMotion.current = null;
			const destination = getCardTransform(letterCard, trigger);
			letterCard.animate(
				{ transform: [current, destination] },
				{ duration: 250, easing: 'ease-in-out', fill: 'forwards' },
			);
		},
		[open, triggerRef],
	);

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<LetterDialogContent
				overlayClassName={motion.dialog}
				onCloseAutoFocus={handleCloseAutoFocus}
				showCloseButton={false}
				aria-describedby={undefined}
				className={cn(
					'text-rp-label-night group inset-0 right-(--removed-body-scroll-bar-size,0px) mx-auto flex max-h-none w-auto max-w-lg translate-none flex-col gap-0 overflow-hidden rounded-none bg-transparent p-0 shadow-none',
					motion.dialog,
				)}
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
						<div ref={animatePaper} className="mx-5 flex min-w-0 flex-col gap-3">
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
								className={cn(
									'pointer-events-auto bg-cover motion-safe:will-change-transform',
									paperBackgrounds[paper],
								)}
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
							<Link
								className="pointer-events-auto group-data-[state=closed]:pointer-events-none motion-safe:transition-opacity motion-safe:duration-60 motion-safe:group-data-[state=closed]:opacity-0"
								href={writeHref}
							>
								{recipient}님에게 롤링페이퍼 쓰기
							</Link>
						</Button>
					</article>
				</div>
			</LetterDialogContent>
		</Dialog>
	);
}
