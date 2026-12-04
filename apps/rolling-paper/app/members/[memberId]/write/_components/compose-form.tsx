'use client';

import { useRouter } from 'next/navigation';
import type { ChangeEvent, CompositionEvent, MouseEvent } from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { Button, Textarea, Txt, toast } from '@depromeet/dpm-system';

import { Header } from '@/shared/components';
import { ChevronLeft, CircleAlert } from '@/shared/components/icons';
import type { LetterPaper } from '@/shared/rolling-paper';
import { saveSentLetter } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import type { Member } from '../../../_data/member';
import { ComposeConfirmation } from './compose-confirmation';
import { ComposeLetter } from './compose-letter';
import { ComposeOptions } from './compose-options';

const maxCharacters = 200;
const sender = '홍길동';
const messagePlaceholder = '이곳을 눌러 메세지를 작성해주세요.';
const messageClassName =
	'text-rp-label-night min-h-0 flex-1 overflow-hidden text-base/6 font-normal wrap-break-word whitespace-pre-wrap';

interface ComposeFormProps {
	member: Member;
	isReply: boolean;
}

export function ComposeForm({ member, isReply }: ComposeFormProps) {
	const [message, setMessage] = useState('');
	const [editingMessage, setEditingMessage] = useState('');
	const [paper, setPaper] = useState<LetterPaper>('holly');
	const [isSecret, setIsSecret] = useState(false);
	const dialogRef = useRef<HTMLDialogElement>(null);
	const messageRef = useRef<HTMLTextAreaElement>(null);
	const dialogId = useId();

	const router = useRouter();

	useEffect(() => {
		const dialog = dialogRef.current;
		const viewport = window.visualViewport;

		if (!dialog || !viewport) {
			return;
		}

		const updateEditorViewport = () => {
			dialog.style.setProperty('--compose-editor-height', `${viewport.height}px`);
			dialog.style.setProperty('--compose-editor-offset', `${viewport.offsetTop}px`);
		};

		updateEditorViewport();
		viewport.addEventListener('resize', updateEditorViewport);

		return () => viewport.removeEventListener('resize', updateEditorViewport);
	}, []);

	const recipientHref = `/members/${member.id}`;
	const backHref = isReply ? '/me' : recipientHref;
	const characterCount = Array.from(editingMessage).length;
	const canSend = Boolean(message.trim());

	const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
		const { currentTarget, nativeEvent } = event;
		const isComposing = nativeEvent instanceof InputEvent && nativeEvent.isComposing;
		const value = currentTarget.value;

		setEditingMessage(isComposing ? value : Array.from(value).slice(0, maxCharacters).join(''));
	};

	const handleCompositionEnd = (event: CompositionEvent<HTMLTextAreaElement>) => {
		setEditingMessage(Array.from(event.currentTarget.value).slice(0, maxCharacters).join(''));
	};

	const handleStartEditing = (event: MouseEvent<HTMLButtonElement>) => {
		setEditingMessage(message);
		event.currentTarget.focus({ preventScroll: true });
		dialogRef.current?.showModal();
		messageRef.current?.focus({ preventScroll: true });
	};

	const handleEditorSurfaceMouseDown = (event: MouseEvent<HTMLElement>) => {
		if (event.target !== messageRef.current) {
			event.preventDefault();
		}
	};

	const handleCancelEditing = () => {
		dialogRef.current?.close();
	};

	const handleFinishEditing = () => {
		setMessage(
			Array.from(messageRef.current?.value ?? editingMessage)
				.slice(0, maxCharacters)
				.join(''),
		);
		dialogRef.current?.close();
	};

	const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
		if (message.trim()) {
			return;
		}

		event.preventDefault();
		router.replace(backHref);
	};

	const handleSend = () => {
		saveSentLetter({
			id: Array.from(crypto.getRandomValues(new Uint32Array(4)), (value) =>
				value.toString(16).padStart(8, '0'),
			).join(''),
			recipientId: String(member.id),
			message: message.trim(),
			paper,
			isSecret,
			sentAt: new Date().toISOString(),
		});
		toast.success('롤페를 보냈어요', {
			position: 'bottom-center',
			style: { marginBottom: '112px' },
		});
		router.replace(`${recipientHref}?filter=mine${isReply ? '&from=me' : ''}`);
	};

	return (
		<>
			<div className="relative z-10 flex min-h-0 flex-1 flex-col">
				<Header
					className="supports-[-webkit-touch-callout:none]:bg-rp-night-950 supports-[-webkit-touch-callout:none]:sticky supports-[-webkit-touch-callout:none]:top-0 supports-[-webkit-touch-callout:none]:z-10"
					leftAddon={
						<ComposeConfirmation kind="discard" onConfirm={() => router.replace(backHref)}>
							<button
								type="button"
								onClick={handleBack}
								aria-label="뒤로가기"
								className="text-rp-label-night-assistive flex min-h-11 min-w-11 items-center"
							>
								<ChevronLeft aria-hidden="true" />
							</button>
						</ComposeConfirmation>
					}
				>
					<Header.Title className="max-w-[calc(100%-6rem)] truncate">
						{member.name}님에게 롤페 쓰기
					</Header.Title>
				</Header>
				<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
					<section className="flex shrink-0 flex-col items-center gap-3 px-9 py-5">
						<ComposeLetter recipient={member.name} sender={sender} paper={paper}>
							<p className={messageClassName}>
								{message || <span className="text-rp-label-night/50">{messagePlaceholder}</span>}
							</p>
							<button
								type="button"
								aria-label="롤링페이퍼 메시지 작성"
								aria-haspopup="dialog"
								aria-controls={dialogId}
								className="focus-visible:outline-rp-sora absolute inset-0 rounded-[20px] focus-visible:outline-2 focus-visible:-outline-offset-2"
								onClick={handleStartEditing}
							/>
						</ComposeLetter>
						<Txt
							variant="caption1"
							className="text-rp-label-night-assistive flex w-full max-w-75.75 items-center gap-1 text-[12px]/[16px] tracking-[-0.12px]"
						>
							<CircleAlert className="shrink-0" />
							실명으로 보내지고, 보낸 뒤에는 고치거나 삭제할 수 없어요
						</Txt>
					</section>
					<ComposeOptions
						recipient={member.name}
						paper={paper}
						isSecret={isSecret}
						onPaperChange={setPaper}
						onVisibilityChange={setIsSecret}
					/>
					<div className="sticky bottom-0">
						<footer className="mt-auto shrink-0 px-4 pt-3 pb-[calc(1.25rem+var(--spacing-safe-area-bottom))]">
							<ComposeConfirmation kind="send" onConfirm={handleSend}>
								<Button
									size="lg"
									variant="none"
									type="button"
									className="bg-rp-accent text-rp-label-on-sora focus-visible:outline-rp-sora w-full focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-100 in-[body:has([data-rp-compose-confirmation])]:opacity-0"
									disabled={!canSend}
								>
									보내기
								</Button>
							</ComposeConfirmation>
						</footer>
					</div>
				</div>
			</div>
			<dialog
				ref={dialogRef}
				id={dialogId}
				aria-labelledby={`${dialogId}-title`}
				data-rp-compose-editor
				className={cn(
					'group fixed inset-x-0 top-(--compose-editor-offset,0px) bottom-auto mx-auto h-(--compose-editor-height,100dvh) max-h-none w-full max-w-lg grid-rows-[auto_minmax(0,1fr)] overflow-clip open:grid',
					'backdrop:bg-rp-editor-bottom backdrop:bg-rp-editor bg-transparent text-inherit backdrop:touch-none',
				)}
			>
				<Header
					className="bg-rp-editor-top sticky top-0"
					leftAddon={
						<button type="button" className="min-h-11 text-body2" onClick={handleCancelEditing}>
							취소
						</button>
					}
					rightAddon={
						<button type="button" className="min-h-11 text-body2" onClick={handleFinishEditing}>
							완료
						</button>
					}
				>
					<Header.Title id={`${dialogId}-title`} className="sr-only">
						{member.name}님에게 롤페 쓰기
					</Header.Title>
				</Header>
				<section
					onMouseDown={handleEditorSurfaceMouseDown}
					className="scrollbar-none flex min-h-0 flex-col items-center gap-2 overflow-x-hidden overflow-y-auto overscroll-y-none px-9 py-2 motion-safe:translate-y-3 motion-safe:transition-transform motion-safe:duration-240 motion-safe:group-open:translate-y-0 starting:motion-safe:group-open:translate-y-3"
				>
					<ComposeLetter recipient={member.name} sender={sender} paper={paper} className="shrink-0">
						<Textarea
							ref={messageRef}
							rows={4}
							className={cn(
								messageClassName,
								'placeholder:text-rp-label-night/50 touch-pan-y resize-none rounded-none border-0 bg-transparent p-0',
							)}
							aria-label="롤링페이퍼 메시지"
							placeholder={messagePlaceholder}
							value={editingMessage}
							onChange={handleMessageChange}
							onCompositionEnd={handleCompositionEnd}
						/>
					</ComposeLetter>
					<output aria-label="메시지 글자 수" className="shrink-0 text-[14px]/[20px] tabular-nums">
						{Math.min(characterCount, maxCharacters)}/{maxCharacters}
					</output>
				</section>
			</dialog>
		</>
	);
}
