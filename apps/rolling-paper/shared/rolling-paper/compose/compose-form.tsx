'use client';

import { usePathname, useRouter } from 'next/navigation';
import type {
	CSSProperties,
	ChangeEvent,
	CompositionEvent,
	FormEvent,
	MouseEvent,
	Ref,
} from 'react';
import { memo, useEffect, useRef, useState } from 'react';
import { Textarea, Txt, toast } from '@depromeet/dpm-system';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
	rollingPaperMutations,
	rollingPaperQueries,
	type WriteRollingPaperRequest,
	type WriteRollingPaperResponse,
} from '@/shared/api/rolling-paper';
import { ChevronLeft, CircleAlert } from '@/shared/components/icons';
import { Button, Dialog, DialogClose, DialogTitle, DialogTrigger } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { getInvitationRollingPapersPath } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/clarity';
import { LetterDialogContent, LetterPaperCard, type LetterPaper } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import type { RecipientTarget } from '../recipient-target';
import { ComposeConfirmation } from './compose-confirmation';
import { ComposeOptions } from './compose-options';
import motion from './editor-motion.module.css';
import toastStyles from './send-toast.module.css';
import { getWriteError } from './write-error';

const maxCharacters = 200;
const stationeryByPaper = {
	holly: 'HOLLY',
	bells: 'BELL',
	tree: 'TREE',
	snowman: 'SNOWMAN',
} satisfies Record<LetterPaper, WriteRollingPaperRequest['body']['stationery']>;
const messagePlaceholder = '이곳을 눌러 메세지를 작성해주세요.';
const messageClassName =
	'text-rp-label-night min-h-0 flex-1 text-base/6 font-normal wrap-break-word whitespace-pre-wrap';
const composeAction = CLARITY_ACTION_ID.RP_COMPOSE;

type WriteVisibility = WriteRollingPaperRequest['body']['visibility'];

interface BrowserNavigation {
	canGoBack: boolean;
	currentEntry: Pick<NavigationHistoryEntry, 'index'> | null;
	entries: () => Pick<NavigationHistoryEntry, 'url'>[];
}

function canReturnToRecipient(recipientHref: string) {
	const { navigation } = window as Window & { navigation?: BrowserNavigation };
	if (!navigation?.canGoBack || !navigation.currentEntry) {
		return false;
	}

	const previousUrl = navigation.entries()[navigation.currentEntry.index - 1]?.url;
	return previousUrl ? new URL(previousUrl).pathname === recipientHref : false;
}

function handleOpenAutoFocus(event: Event) {
	const dialog = event.target;
	if (!(dialog instanceof HTMLFormElement)) {
		return;
	}
	const input = dialog.elements.namedItem('message');
	if (input instanceof HTMLTextAreaElement) {
		event.preventDefault();
		input.focus({ preventScroll: true });
	}
}

function handleCloseAutoFocus(event: Event) {
	const dialog = event.target;
	if (!(dialog instanceof HTMLFormElement) || !dialog.id) {
		return;
	}

	const trigger = dialog.ownerDocument.querySelector<HTMLButtonElement>(
		`button[aria-controls="${CSS.escape(dialog.id)}"]`,
	);
	if (trigger) {
		event.preventDefault();
		trigger.focus({ preventScroll: true });
	}
}

function handleEditorSurfaceMouseDown(event: MouseEvent<HTMLElement>) {
	if (!(event.target instanceof HTMLTextAreaElement)) {
		event.preventDefault();
	}
}

const syncEditorViewport = (dialog: HTMLFormElement | null) => {
	const viewport = window.visualViewport;
	if (!dialog || !viewport) {
		return;
	}

	const updateViewport = () => {
		dialog.style.setProperty('--letter-dialog-height', `${viewport.height}px`);
		dialog.style.setProperty('--letter-dialog-offset', `${viewport.offsetTop}px`);
	};

	updateViewport();
	viewport.addEventListener('resize', updateViewport);
	viewport.addEventListener('scroll', updateViewport);

	return () => {
		viewport.removeEventListener('resize', updateViewport);
		viewport.removeEventListener('scroll', updateViewport);
	};
};

export type ComposeTarget = RecipientTarget | { rollingPaperId: number };

interface ComposeFormProps {
	target: ComposeTarget;
	recipientName: string;
	senderName: string;
}

export function ComposeForm({ target, recipientName, senderName }: ComposeFormProps) {
	const [message, setMessage] = useState('');
	const [paper, setPaper] = useState<LetterPaper>('holly');
	const [isSecret, setIsSecret] = useState(false);
	const [isEditorOpen, setIsEditorOpen] = useState(false);
	const [shouldFadeMessage, setShouldFadeMessage] = useState(false);
	const [paperScroll, setPaperScroll] = useState({ preview: 0, editor: 0 });

	const previewScrollerRef = useRef<HTMLDivElement>(null);
	const editorScrollerRef = useRef<HTMLDivElement>(null);
	const requestKey = useRef<string | null>(null);
	const lastTrackedPathname = useRef<string | null>(null);
	const lastTrackedSuccessKey = useRef<string | null>(null);
	const unconfirmedVisibility = useRef<WriteVisibility | 'mixed' | null>(null);

	const pathname = usePathname();
	const router = useRouter();
	const queryClient = useQueryClient();
	const { track } = useClarity();
	const writeCallbacks = {
		onSuccess: (
			_response: WriteRollingPaperResponse,
			{ body }: Pick<WriteRollingPaperRequest, 'body'>,
		) => finishWriting(body.requestKey, body.visibility),
		onError: (error: unknown, { body }: Pick<WriteRollingPaperRequest, 'body'>) =>
			handleWriteError(error, body),
	};
	const memberWrite = useMutation({
		...rollingPaperMutations.writeToMember,
		...writeCallbacks,
	});
	const invitationWrite = useMutation({
		...rollingPaperMutations.writeViaInvite,
		...writeCallbacks,
	});
	const replyWrite = useMutation({
		...rollingPaperMutations.writeReply,
		...writeCallbacks,
	});

	const isInvite = 'slug' in target;
	const isReply = 'rollingPaperId' in target;

	const { write, recipientHref } = (function getWriteTarget() {
		if (isReply) {
			return { write: replyWrite, recipientHref: '/me' };
		}

		if (isInvite) {
			return { write: invitationWrite, recipientHref: getInvitationRollingPapersPath(target.slug) };
		}

		return { write: memberWrite, recipientHref: `/members/${target.memberId}` };
	})();
	const { isPending } = write;

	const content = message.trim();
	const canSend = content.length > 0 && !isPending;

	const handleEditorOpenChange = (open: boolean, previewMessage = message) => {
		const input = editorScrollerRef.current?.querySelector('textarea');
		const hasDifferentContent = input && (input.scrollTop !== 0 || input.value !== previewMessage);
		setShouldFadeMessage(!open && Boolean(hasDifferentContent));
		setPaperScroll({
			preview: previewScrollerRef.current?.scrollTop ?? 0,
			editor: editorScrollerRef.current?.scrollTop ?? 0,
		});
		setIsEditorOpen(open);
	};

	const handleFinishEditing = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const value = new FormData(event.currentTarget).get('message');
		const nextMessage = Array.from(String(value ?? ''))
			.slice(0, maxCharacters)
			.join('');
		setMessage(nextMessage);
		handleEditorOpenChange(false, nextMessage);
	};

	const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
		if (message.trim()) {
			return;
		}

		event.preventDefault();
		router.replace(recipientHref);
	};

	const finishSending = () => {
		toast.success('롤링페이퍼를 보냈어요', {
			position: 'bottom-center',
			style: { marginBottom: 'calc(2.5rem + max(1.25rem, var(--spacing-safe-area-bottom)))' },
		});
		if (isReply) {
			router.replace('/me?tab=sent');
			return;
		}
		if (canReturnToRecipient(recipientHref)) {
			router.back();
			return;
		}
		router.replace(recipientHref);
	};

	const finishWriting = async (submittedRequestKey: string, visibility: WriteVisibility | null) => {
		if (lastTrackedSuccessKey.current !== submittedRequestKey && (isReply || visibility !== null)) {
			lastTrackedSuccessKey.current = submittedRequestKey;
			const writeSuccess =
				visibility === 'PRIVATE'
					? composeAction.SEND_SUCCESS_SECRET
					: composeAction.SEND_SUCCESS_PUBLIC;
			track(isReply ? composeAction.REPLY_SEND_SUCCESS : writeSuccess);
		}

		if (isReply) {
			await queryClient.invalidateQueries({ queryKey: rollingPaperQueries.sent.queryKey });
			finishSending();
			return;
		}

		const detailQuery = isInvite
			? rollingPaperQueries.inviteRollingPapers(target.slug)
			: rollingPaperQueries.memberRollingPapers(target.memberId);
		const relatedQuery = isInvite
			? rollingPaperQueries.invitationPreview(target.slug)
			: rollingPaperQueries.recipients;
		await Promise.all([
			queryClient.invalidateQueries({ queryKey: detailQuery.queryKey }),
			queryClient.invalidateQueries({ queryKey: relatedQuery.queryKey }),
		]);
		finishSending();
	};

	const handleWriteError = async (error: unknown, body: WriteRollingPaperRequest['body']) => {
		const { status, code, message: errorMessage } = await getWriteError(error);
		const wasAlreadySent = status === 409 && code === 'ROLLING_PAPER-409-01';

		if (wasAlreadySent) {
			const earlierVisibility = unconfirmedVisibility.current;
			await finishWriting(
				body.requestKey,
				earlierVisibility === 'mixed' ? null : (earlierVisibility ?? body.visibility),
			);
			return;
		}

		// 응답이 유실됐을 수 있으면 같은 요청 키의 재시도에서 이 공개 범위를 사용함
		const mayHaveBeenSent =
			code !== 'OFFLINE' && (status === null || status === 408 || status >= 500);
		if (mayHaveBeenSent) {
			const earlierVisibility = unconfirmedVisibility.current;
			unconfirmedVisibility.current =
				earlierVisibility === null || earlierVisibility === body.visibility
					? body.visibility
					: 'mixed';
		}

		track(composeAction.SEND_FAIL);
		toast.error(errorMessage, {
			position: 'bottom-center',
			className: cn(toastStyles.send, toastStyles.error),
		});
	};

	const handleSend = () => {
		if (!canSend) {
			return;
		}

		track(composeAction.SEND_CONFIRM);
		requestKey.current ??= crypto.randomUUID();
		const body: WriteRollingPaperRequest['body'] = {
			content,
			stationery: stationeryByPaper[paper],
			visibility: isSecret ? 'PRIVATE' : 'PUBLIC',
			requestKey: requestKey.current,
		};

		if (isReply) {
			replyWrite.mutate({ path: { rollingPaperId: target.rollingPaperId }, body });
			return;
		}

		if (isInvite) {
			invitationWrite.mutate({ path: { slug: target.slug }, body });
			return;
		}

		memberWrite.mutate({ path: { memberId: target.memberId }, body });
	};

	useEffect(() => {
		if (lastTrackedPathname.current === pathname) {
			return;
		}
		lastTrackedPathname.current = pathname;
		track(isReply ? composeAction.REPLY_VIEW : composeAction.VIEW);
	}, [isReply, pathname, track]);

	return (
		<Dialog open={isEditorOpen} onOpenChange={handleEditorOpenChange}>
			<div className="relative z-10 flex min-h-0 flex-1 flex-col">
				<AppLayout.Header
					className="bg-rp-night-950"
					leftAddon={
						<ComposeConfirmation kind="discard" onConfirm={() => router.replace(recipientHref)}>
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
					<AppLayout.Header.Title className="max-w-[calc(100%-6rem)] truncate">
						{recipientName}님에게 롤페 쓰기
					</AppLayout.Header.Title>
				</AppLayout.Header>
				<div
					ref={previewScrollerRef}
					className="flex min-h-0 flex-1 scroll-pb-(--app-layout-footer-height) flex-col overflow-y-auto [scrollbar-width:none]"
				>
					<fieldset disabled={isPending} className="contents">
						<ComposePreview
							recipientName={recipientName}
							senderName={senderName}
							paper={paper}
							message={message}
						/>
						<ComposeOptions
							recipient={recipientName}
							paper={paper}
							isSecret={isSecret}
							onPaperChange={setPaper}
							onVisibilityChange={setIsSecret}
						/>
					</fieldset>
					<AppLayout.Footer className="pt-3">
						<ComposeConfirmation kind="send" onConfirm={handleSend} isPending={isPending}>
							<Button
								variant="gradient"
								type="button"
								className="focus-visible:outline-rp-sora w-full focus-visible:outline-2 focus-visible:outline-offset-2 in-[body:has([data-rp-compose-confirmation])]:rounded-2xl"
								onClick={() => track(composeAction.SEND_CLICK)}
								disabled={!canSend}
							>
								보내기
							</Button>
						</ComposeConfirmation>
					</AppLayout.Footer>
				</div>
			</div>
			<LetterDialogContent
				pageBackdrop
				overlayClassName={motion.backdrop}
				asChild
				showCloseButton={false}
				aria-describedby={undefined}
				className={cn(
					motion.editor,
					'text-rp-label-night inset-x-0 top-(--letter-dialog-offset,0px) right-(--removed-body-scroll-bar-size,0px) mx-auto h-(--letter-dialog-height,100dvh) max-h-none w-auto max-w-lg translate-none grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-clip rounded-none bg-transparent p-0 shadow-none motion-safe:data-[state=open]:animate-none!',
				)}
				onOpenAutoFocus={handleOpenAutoFocus}
				onCloseAutoFocus={handleCloseAutoFocus}
				onInteractOutside={(event) => event.preventDefault()}
			>
				<form
					ref={syncEditorViewport}
					onSubmit={handleFinishEditing}
					style={
						{
							'--preview-scroll': `${paperScroll.preview}px`,
							'--editor-scroll': `${paperScroll.editor}px`,
						} as CSSProperties
					}
				>
					<DialogTitle className="sr-only">{recipientName}님에게 롤페 쓰기</DialogTitle>
					<AppLayout.Header
						className={motion.fade}
						leftAddon={
							<DialogClose asChild>
								<button
									type="button"
									aria-label="뒤로가기"
									className="flex min-h-11 min-w-11 items-center text-label-inverse"
								>
									<ChevronLeft aria-hidden="true" />
								</button>
							</DialogClose>
						}
						rightAddon={
							<button type="submit" className="min-h-11 text-body2 font-semibold">
								완료
							</button>
						}
					/>
					<ComposeEditorMessage
						ref={editorScrollerRef}
						initialMessage={message}
						shouldFadeMessage={shouldFadeMessage}
						recipient={recipientName}
						senderName={senderName}
						paper={paper}
					/>
				</form>
			</LetterDialogContent>
		</Dialog>
	);
}

interface ComposePreviewProps {
	recipientName: string;
	senderName: string;
	paper: LetterPaper;
	message: string;
}

const ComposePreview = memo(function ComposePreview({
	recipientName,
	senderName,
	paper,
	message,
}: ComposePreviewProps) {
	return (
		<section className="flex shrink-0 flex-col items-center gap-3 px-9 py-5">
			<LetterPaperCard
				recipient={recipientName}
				sender={senderName}
				paper={paper}
				className={motion.preview}
			>
				<p className={cn(messageClassName, 'overflow-hidden')}>
					{message ? message : <span className="text-rp-label-night/50">{messagePlaceholder}</span>}
				</p>
				<DialogTrigger asChild>
					<button
						type="button"
						aria-label="롤링페이퍼 메시지 작성"
						className="focus-visible:outline-rp-sora absolute inset-0 rounded-[1.25rem] focus-visible:outline-2 focus-visible:-outline-offset-2"
					/>
				</DialogTrigger>
			</LetterPaperCard>
			<Txt
				variant="caption1"
				className="text-rp-label-night-assistive flex w-full items-center gap-1 text-xs/4 tracking-[-0.01em]"
			>
				<CircleAlert className="size-3.25 shrink-0" />
				실명으로 보내지고, 보낸 뒤에는 고치거나 삭제할 수 없어요
			</Txt>
		</section>
	);
});

interface ComposeEditorMessageProps {
	ref: Ref<HTMLDivElement>;
	initialMessage: string;
	shouldFadeMessage: boolean;
	recipient: string;
	senderName: string;
	paper: LetterPaper;
}

function ComposeEditorMessage({
	ref,
	initialMessage,
	shouldFadeMessage,
	recipient,
	senderName,
	paper,
}: ComposeEditorMessageProps) {
	const countRef = useRef<HTMLOutputElement>(null);

	const updateMessage = (input: HTMLTextAreaElement, isComposing: boolean) => {
		const characters = Array.from(input.value);
		if (!isComposing && characters.length > maxCharacters) {
			input.value = characters.slice(0, maxCharacters).join('');
		}

		if (countRef.current) {
			countRef.current.value = `${Math.min(characters.length, maxCharacters)}/${maxCharacters}`;
		}
	};

	const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
		const { currentTarget, nativeEvent } = event;
		const isComposing = nativeEvent instanceof InputEvent && nativeEvent.isComposing;
		updateMessage(currentTarget, isComposing);
	};

	const handleCompositionEnd = (event: CompositionEvent<HTMLTextAreaElement>) => {
		updateMessage(event.currentTarget, false);
	};

	return (
		<section
			onMouseDown={handleEditorSurfaceMouseDown}
			className="flex min-h-0 flex-col items-center gap-2 overflow-clip pb-2"
		>
			<div
				ref={ref}
				className={cn(
					'scrollbar-none min-h-0 w-full touch-pan-y overflow-y-auto overscroll-y-none px-9 pt-2',
					motion.paper,
				)}
			>
				<LetterPaperCard recipient={recipient} sender={senderName} paper={paper}>
					<div
						className={cn(
							'relative flex min-h-0 flex-1 flex-col',
							shouldFadeMessage && motion.message,
						)}
					>
						<Textarea
							name="message"
							rows={4}
							className={cn(
								messageClassName,
								'placeholder:text-rp-label-night/50 scrollbar-none touch-pan-y resize-none overflow-y-auto rounded-none border-0 bg-transparent p-0',
							)}
							aria-label="롤링페이퍼 메시지"
							placeholder={messagePlaceholder}
							defaultValue={initialMessage}
							onChange={handleMessageChange}
							onCompositionEnd={handleCompositionEnd}
						/>
						{shouldFadeMessage ? (
							<p
								inert
								className={cn(
									messageClassName,
									'absolute inset-0 overflow-hidden motion-reduce:hidden',
									!initialMessage && 'text-rp-label-night/50',
								)}
							>
								{initialMessage || messagePlaceholder}
							</p>
						) : null}
					</div>
				</LetterPaperCard>
			</div>
			<output
				ref={countRef}
				aria-label="메시지 글자 수"
				className={cn('shrink-0 text-sm/5 tabular-nums', motion.fade)}
			>
				{`${Array.from(initialMessage).length}/${maxCharacters}`}
			</output>
		</section>
	);
}
