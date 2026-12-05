'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type MouseEvent, useRef } from 'react';
import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogOverlay,
	DialogPortal,
	DialogTitle,
	Txt,
	toast,
} from '@depromeet/dpm-system';

import { Header } from '@/shared/components';
import { ChevronLeft } from '@/shared/components/icons';

import { type InboxLetter, myName } from '../../_data/letters';
import { ReportSheet } from './report-sheet';

const relativeTime = new Intl.RelativeTimeFormat('ko');

function formatElapsedTime(sentAt: string) {
	const minutes = Math.max(0, Math.floor((Date.now() - new Date(sentAt).getTime()) / 60_000));

	if (minutes === 0) {
		return '방금 전';
	}
	if (minutes < 60) {
		return relativeTime.format(-minutes, 'minute');
	}
	if (minutes < 1440) {
		return relativeTime.format(-Math.floor(minutes / 60), 'hour');
	}

	return relativeTime.format(-Math.floor(minutes / 1440), 'day');
}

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
	onRestoreFocus: () => void;
}

export function LetterDetail({ selection, onClose, onRestoreFocus }: LetterDetailProps) {
	const didSubmitReport = useRef(false);

	const handleCloseAutoFocus = (event: Event) => {
		event.preventDefault();
		onRestoreFocus();

		if (didSubmitReport.current) {
			didSubmitReport.current = false;
			toast.success('신고가 완료됐어요', {
				position: 'bottom-center',
				style: { marginBottom: '7rem' },
			});
		}
	};

	const handleReport = () => {
		didSubmitReport.current = true;
		onClose();
	};

	const handleOpenChange = (open: boolean) => {
		if (!open) {
			onClose();
		}
	};

	const handleBackgroundClick = ({ target, currentTarget }: MouseEvent<HTMLDivElement>) => {
		if (target === currentTarget) {
			onClose();
		}
	};

	return (
		<Dialog open={selection !== null} onOpenChange={handleOpenChange}>
			<DialogPortal>
				<DialogOverlay
					data-rp-inbox-detail-overlay=""
					className="rp-editor-glow bg-rp-editor-bottom bg-rp-editor motion-safe:data-[state=open]:fade-in-100 motion-safe:data-[state=closed]:animate-none!"
				/>
			</DialogPortal>
			<DialogContent
				data-rp-inbox-detail=""
				showOverlay={false}
				showCloseButton={false}
				aria-describedby={undefined}
				className="text-rp-label-night motion-safe:data-[state=open]:zoom-in-100 inset-0 right-(--removed-body-scroll-bar-size,0px) mx-auto flex max-h-none w-auto max-w-lg translate-none flex-col gap-0 overflow-hidden rounded-none bg-transparent p-0 shadow-none motion-safe:data-[state=closed]:animate-none!"
				onCloseAutoFocus={handleCloseAutoFocus}
			>
				<DialogTitle className="sr-only">롤링페이퍼 상세</DialogTitle>
				<div className="bg-rp-editor-top pt-safe-area-top pointer-events-none absolute inset-x-0 top-0 z-10 supports-[-webkit-touch-callout:none]:fixed">
					<Header
						className="pointer-events-auto mx-auto max-w-lg"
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
						<Header.Title>내 롤링페이퍼</Header.Title>
					</Header>
				</div>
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
				<div className="pointer-events-auto relative isolate flex aspect-square flex-col gap-3 overflow-hidden rounded-[1.25rem] px-5 py-8">
					<Image
						src={`/letter-assets/${paper}-letter.webp`}
						alt=""
						fill
						sizes="calc((min(100vw, 32rem) - 4.5rem) * 1.188)"
						className="-z-10 scale-[1.188] object-cover"
					/>
					<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter">
						To. {recipient}님
					</Txt>
					<Txt
						variant="body2"
						className="drop-shadow-rp-letter min-h-0 flex-1 overflow-y-auto overscroll-y-contain wrap-break-word whitespace-pre-wrap"
					>
						{message}
					</Txt>
					<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter text-right">
						From. {sender}
					</Txt>
				</div>
			</div>
			{isReceived ? (
				<div className="flex w-full flex-col items-center gap-4">
					<Button asChild variant="none" size="lg" className="bg-rp-accent text-rp-label-on-sora">
						<Link
							href={`/members/${counterpart.id}/write?from=me`}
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
