'use client';

import Image, { getImageProps } from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import type {
	CSSProperties,
	ChangeEvent,
	CompositionEvent,
	FormEvent,
	KeyboardEvent,
	MouseEvent,
	ReactNode,
	Ref,
	RefObject,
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
import { CLARITY_ACTION_ID } from '@/shared/constants';
import { getInvitationRollingPapersPath } from '@/shared/invitation/paths';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers';
import {
	getProfileImage,
	letterCardImages,
	letterCardSizes,
	LetterDialogContent,
	type LetterPaper,
	LetterPaperCard,
	type RecipientTarget,
} from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import { ComposeConfirmation } from './compose-confirmation';
import { ComposeOptions } from './compose-options';
import motion from './editor-motion.module.css';
import toastStyles from './send-toast.module.css';
import { getWriteError } from './write-error';

const maxCharacters = 200;
const recipientPlaceholder = '받는 사람(최대 10자)';
const maxRecipientLength = 10;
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
const sendCompleteGif = '/animations/send-complete.gif';
const sendCompleteDuration = 1800;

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

// 서버의 RollingPaperRecipientName과 같은 기준으로 검사하고, 합성 이모지의 연결 문자는 보존함
function normalizeRecipientName(value: string) {
	const name = value.replace(
		// oxlint-disable-next-line no-control-regex -- Kotlin Char.isWhitespace의 제어문자 범위도 양끝에서 제거함
		/^[\p{Z}\u0009-\u000d\u001c-\u001f]+|[\p{Z}\u0009-\u000d\u001c-\u001f]+$/gu,
		'',
	);
	const hasInvalidCharacters = /[\p{Cc}\u2028\u2029]/u.test(name);
	const hasVisibleCharacters = /[^\p{Z}\u200b-\u200d\u2060\ufeff\u3164\u115f\u2800]/u.test(name);
	if (
		hasInvalidCharacters ||
		!hasVisibleCharacters ||
		Array.from(name).length > maxRecipientLength
	) {
		return null;
	}
	return name;
}

function handleRecipientChange(event: ChangeEvent<HTMLInputElement>) {
	const input = event.currentTarget;
	const characters = Array.from(input.value);
	if (characters.length > maxRecipientLength) {
		input.value = characters.slice(0, maxRecipientLength).join('');
	}
}

function handleRecipientKeyDown(event: KeyboardEvent<HTMLInputElement>) {
	if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
		return;
	}
	event.preventDefault();
	event.currentTarget.form?.querySelector('textarea')?.focus();
}

function handleOpenAutoFocus(event: Event) {
	const dialog = event.target;
	if (!(dialog instanceof HTMLFormElement)) {
		return;
	}
	const name = dialog.elements.namedItem('receiverName');
	if (name instanceof HTMLInputElement && !normalizeRecipientName(name.value)) {
		event.preventDefault();
		name.focus({ preventScroll: true });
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

function wait(duration: number) {
	return new Promise<void>((resolve) => {
		window.setTimeout(resolve, duration);
	});
}

function prefersSendMotion() {
	return window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
}

async function preloadListImages(recipientName: string | null) {
	const images = Object.values(letterCardImages).map((src) =>
		getImageProps({ src, alt: '', fill: true, sizes: letterCardSizes }),
	);
	if (recipientName !== null) {
		const src = getProfileImage(recipientName, 'dark');
		images.push(getImageProps({ src, alt: '', width: 60, height: 60 }));
	}

	// 목록의 Next Image와 같은 해상도를 선택하고, 일부 이미지가 실패해도 전송은 완료함
	await Promise.allSettled(
		images.map(({ props }) => {
			const image = new window.Image();
			if (props.sizes) {
				image.sizes = props.sizes;
			}
			if (props.srcSet) {
				image.srcset = props.srcSet;
			}
			image.src = props.src;
			return image.decode();
		}),
	);
}

function handleEditorSurfaceMouseDown(event: MouseEvent<HTMLElement>) {
	if (!(event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement)) {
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

type LetterDraft = Omit<WriteRollingPaperRequest['body'], 'requestKey'>;

interface ComposeEditorProps {
	senderName: string;
	isPending: boolean;
	onBack: () => void;
	delivery:
		| {
				kind: 'direct';
				sceneRef: RefObject<HTMLDivElement | null>;
				recipientName: string;
				onConfirm: (letter: LetterDraft) => void;
				onOpen?: () => void;
		  }
		| { kind: 'attachment'; onShare: (letter: LetterDraft & { recipientName: string }) => void };
}

interface ComposeFormProps {
	target: ComposeTarget;
	recipientName: string;
	senderName: string;
}

export function ComposeForm({ target, recipientName, senderName }: ComposeFormProps) {
	const [sendComplete, setSendComplete] = useState<SendCompleteProps | null>(null);

	const requestKey = useRef<string | null>(null);
	const lastTrackedPathname = useRef<string | null>(null);
	const lastTrackedSuccessKey = useRef<string | null>(null);
	const unconfirmedVisibility = useRef<WriteVisibility | 'mixed' | null>(null);
	const sendSceneRef = useRef<HTMLDivElement>(null);
	const sendCompleteGifRef = useRef<HTMLImageElement | null>(null);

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

	const isCurrentComposePage = () =>
		sendSceneRef.current?.isConnected && window.location.pathname === pathname;

	const finishSending = () => {
		if (!isCurrentComposePage()) {
			return;
		}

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

	const handleOpenSendConfirmation = () => {
		track(composeAction.SEND_CLICK);
		if (!prefersSendMotion()) {
			return;
		}

		// 반복되지 않는 GIF를 매번 처음부터 재생하기 위해 새 주소로 미리 불러옴
		const preload = new window.Image();
		preload.src = `${sendCompleteGif}?play=${Date.now()}`;
		sendCompleteGifRef.current = preload;
	};

	const playSendMotion = async () => {
		const scene = sendSceneRef.current;
		const card = scene?.querySelector<HTMLElement>('[data-send-card] [data-letter-card]');
		if (!scene || !card || !prefersSendMotion()) {
			return;
		}

		// 스크롤 위치와 편지지 좌표를 유지하면서 헤더 뒤까지 이동 영역을 넓힘
		const scroller = scene.querySelector<HTMLElement>('[data-send-scroller]');
		if (scroller) {
			const headerHeight = scroller.offsetTop;
			scroller.style.marginTop = `${-headerHeight}px`;
			scroller.style.paddingTop = `${headerHeight}px`;
		}

		for (const chrome of scene.querySelectorAll<HTMLElement>('[data-send-chrome]')) {
			chrome.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 200,
				easing: 'ease-in',
				fill: 'forwards',
			});
		}
		const pullDistance = 36;
		const pulled = { transform: `translateY(${pullDistance}px)` };
		await card.animate([{ transform: 'none' }, pulled], {
			duration: 250,
			easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
			fill: 'forwards',
		}).finished;

		if (!isCurrentComposePage()) {
			return;
		}

		const exitY = pullDistance - card.getBoundingClientRect().bottom - 24;
		await card.animate([pulled, { transform: `translateY(${exitY}px) scale(0.92)` }], {
			duration: 350,
			easing: 'cubic-bezier(0.55, 0, 0.75, 0.1)',
			fill: 'forwards',
		}).finished;

		if (!isCurrentComposePage()) {
			return;
		}

		// 전송 완료 화면에서 GIF가 뒤늦게 나타나지 않도록 진입 시점에만 로딩 여부를 확인함
		const gif = sendCompleteGifRef.current;
		const isGifReady = gif?.complete && gif.naturalWidth > 0;
		setSendComplete({ gifSrc: isGifReady ? gif.src : null });
		await wait(sendCompleteDuration);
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

		if (isCurrentComposePage()) {
			preloadListImages(isReply ? null : recipientName);
		}

		// 이미 전송이 끝났으므로 모션 취소나 목록 갱신 오류를 전송 실패로 처리하지 않음
		if (isReply) {
			await Promise.allSettled([
				queryClient.invalidateQueries({ queryKey: rollingPaperQueries.sent.queryKey }),
				playSendMotion(),
			]);
			finishSending();
			return;
		}

		const detailQuery = isInvite
			? rollingPaperQueries.inviteRollingPapers(target.slug)
			: rollingPaperQueries.memberRollingPapers(target.memberId);
		const relatedQuery = isInvite
			? rollingPaperQueries.invitationPreview(target.slug)
			: rollingPaperQueries.recipients;
		await Promise.allSettled([
			queryClient.invalidateQueries({ queryKey: detailQuery.queryKey }),
			queryClient.invalidateQueries({ queryKey: relatedQuery.queryKey }),
			playSendMotion(),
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
		const scene = sendSceneRef.current;
		if (!scene || !isCurrentComposePage()) {
			return;
		}

		scene.inert = false;
		toast.error(errorMessage, {
			position: 'bottom-center',
			className: cn(toastStyles.send, toastStyles.error),
		});
	};

	const handleSend = (letter: LetterDraft) => {
		const scene = sendSceneRef.current;
		if (!scene || scene.inert || isPending) {
			return;
		}

		// 요청 상태가 렌더링되기 전의 연타부터 성공 후 화면 이동까지 작성 화면 전체를 잠금
		scene.inert = true;
		track(composeAction.SEND_CONFIRM);
		requestKey.current ??= crypto.randomUUID();
		const body: WriteRollingPaperRequest['body'] = {
			...letter,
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
		<>
			<ComposeEditor
				delivery={{
					kind: 'direct',
					sceneRef: sendSceneRef,
					recipientName,
					onConfirm: handleSend,
					onOpen: handleOpenSendConfirmation,
				}}
				senderName={senderName}
				isPending={isPending}
				onBack={() => router.replace(recipientHref)}
			/>
			{sendComplete ? <SendComplete gifSrc={sendComplete.gifSrc} /> : null}
		</>
	);
}

export function ComposeEditor({ delivery, senderName, isPending, onBack }: ComposeEditorProps) {
	const [receiverName, setReceiverName] = useState('');
	const [message, setMessage] = useState('');
	const [paper, setPaper] = useState<LetterPaper>('holly');
	const [isSecret, setIsSecret] = useState(false);
	const [isEditorOpen, setIsEditorOpen] = useState(false);
	const [shouldFadeMessage, setShouldFadeMessage] = useState(false);
	const [paperScroll, setPaperScroll] = useState({ preview: 0, editor: 0 });

	const previewScrollerRef = useRef<HTMLDivElement>(null);
	const editorScrollerRef = useRef<HTMLDivElement>(null);

	const content = message.trim();
	const isAttachment = delivery.kind === 'attachment';
	const recipientName = isAttachment ? receiverName : delivery.recipientName;
	const title = recipientName ? `${recipientName}님에게 롤페 쓰기` : '롤페 쓰기';
	const canSend = content.length > 0 && (!isAttachment || Boolean(receiverName)) && !isPending;
	const letter: LetterDraft = {
		content,
		stationery: stationeryByPaper[paper],
		visibility: isSecret ? 'PRIVATE' : 'PUBLIC',
	};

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
		const form = new FormData(event.currentTarget);
		if (isAttachment) {
			const name = normalizeRecipientName(String(form.get('receiverName') ?? ''));
			if (!name) {
				const input = event.currentTarget.elements.namedItem('receiverName');
				if (input instanceof HTMLInputElement) {
					input.focus({ preventScroll: true });
					if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
						input.animate({ translate: ['0', '-4px', '4px', '-2px', '0'] }, { duration: 220 });
					}
				}
				toast.error('받는 사람의 이름을 작성해주세요!', {
					position: 'top-center',
					className: toastStyles.error,
				});
				return;
			}
			setReceiverName(name);
		}
		const value = form.get('message');
		const nextMessage = Array.from(String(value ?? ''))
			.slice(0, maxCharacters)
			.join('');
		setMessage(nextMessage);
		handleEditorOpenChange(false, nextMessage);
	};

	const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
		if (content || receiverName) {
			return;
		}

		event.preventDefault();
		onBack();
	};

	return (
		<Dialog open={isEditorOpen} onOpenChange={handleEditorOpenChange}>
			<div
				ref={isAttachment ? null : delivery.sceneRef}
				className="relative z-10 flex min-h-0 flex-1 flex-col"
			>
				<AppLayout.Header
					data-send-chrome=""
					className="bg-rp-night-950"
					leftAddon={
						<ComposeConfirmation kind="discard" onConfirm={onBack}>
							<button
								type="button"
								onClick={handleBack}
								disabled={isPending}
								aria-label="뒤로가기"
								className="text-rp-label-night-assistive flex min-h-11 min-w-11 items-center"
							>
								<ChevronLeft aria-hidden="true" />
							</button>
						</ComposeConfirmation>
					}
				>
					<AppLayout.Header.Title className="max-w-[calc(100%-6rem)] truncate">
						{title}
					</AppLayout.Header.Title>
				</AppLayout.Header>
				<div
					ref={previewScrollerRef}
					data-send-scroller=""
					className="flex min-h-0 flex-1 scroll-pb-(--app-layout-footer-height) flex-col overflow-y-auto [scrollbar-width:none]"
				>
					<fieldset disabled={isPending} className="contents">
						<ComposePreview
							recipientName={
								isAttachment && !recipientName ? (
									<span className="text-rp-label-night/60">{recipientPlaceholder}</span>
								) : (
									recipientName
								)
							}
							senderName={senderName}
							paper={paper}
							message={message}
						/>
						<div data-send-chrome="" className="flex shrink-0 flex-col">
							<ComposeOptions
								recipient={recipientName}
								paper={paper}
								isSecret={isSecret}
								onPaperChange={setPaper}
								onVisibilityChange={setIsSecret}
							/>
						</div>
					</fieldset>
					<AppLayout.Footer data-send-chrome="" className="pt-3">
						{delivery.kind === 'attachment' ? (
							<Button
								variant="gradient"
								type="button"
								className="w-full"
								disabled={!canSend}
								onClick={() => delivery.onShare({ ...letter, recipientName })}
							>
								보내기
							</Button>
						) : (
							<ComposeConfirmation
								kind="send"
								onConfirm={() => delivery.onConfirm(letter)}
								isPending={isPending}
							>
								<Button
									variant="gradient"
									type="button"
									className="focus-visible:outline-rp-sora w-full focus-visible:outline-2 focus-visible:outline-offset-2 in-[body:has([data-rp-compose-confirmation])]:rounded-2xl"
									onClick={delivery.onOpen}
									disabled={!canSend}
								>
									보내기
								</Button>
							</ComposeConfirmation>
						)}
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
					<DialogTitle className="sr-only">{title}</DialogTitle>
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
						recipient={
							isAttachment ? (
								<input
									name="receiverName"
									type="text"
									autoComplete="off"
									enterKeyHint="next"
									className="placeholder:text-rp-label-night/60 w-[calc(100%-3rem)] bg-transparent focus:outline-none"
									placeholder={recipientPlaceholder}
									onChange={handleRecipientChange}
									defaultValue={receiverName}
									onKeyDown={handleRecipientKeyDown}
								/>
							) : (
								recipientName
							)
						}
						senderName={senderName}
						paper={paper}
					/>
				</form>
			</LetterDialogContent>
		</Dialog>
	);
}

interface ComposePreviewProps {
	recipientName: ReactNode;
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
		<section data-send-card="" className="flex shrink-0 flex-col items-center gap-3 px-9 py-5">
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
				data-send-chrome=""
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
	recipient: ReactNode;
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

interface SendCompleteProps {
	gifSrc: string | null;
}

function SendComplete({ gifSrc }: SendCompleteProps) {
	return (
		<output className="bg-rp-night-950 text-rp-label-night animate-in fade-in-0 fixed inset-0 z-50 block duration-150">
			<div className="relative mx-auto h-full max-w-lg overflow-hidden">
				{/* GIF와 문구에 같은 좌표계를 적용해 화면 비율과 관계없이 봉투 아래에 문구를 배치함 */}
				<div className="absolute top-1/2 left-1/2 aspect-[375/812] w-[max(100%,calc(100dvh*375/812))] -translate-x-1/2 -translate-y-1/2">
					{gifSrc ? <Image src={gifSrc} alt="" fill unoptimized loading="eager" /> : null}
					<div
						className={cn(
							'absolute inset-x-0 flex flex-col items-center gap-3 px-5 text-center',
							gifSrc ? 'top-[47.5%]' : 'top-1/2 -translate-y-1/2',
						)}
					>
						<Txt
							as="p"
							variant="title1"
							weight="bold"
							className="animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both delay-100 duration-300"
						>
							전송 완료!
						</Txt>
						<Txt
							as="p"
							variant="body2"
							className="animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both text-[13px]/[18px] text-[#d7d9ea] delay-100 duration-300"
						>
							롤링페이퍼를 성공적으로 전달했어요
						</Txt>
					</div>
				</div>
			</div>
		</output>
	);
}
