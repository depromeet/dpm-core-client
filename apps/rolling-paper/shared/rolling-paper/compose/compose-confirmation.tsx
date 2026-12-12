'use client';

import type { ReactElement } from 'react';
import { useRef } from 'react';
import { Button } from '@depromeet/dpm-system';

import {
	DialogContent,
	dimModalEdge,
	Dialog,
	DialogClose,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/shared/components/ui';

const confirmationCopy = {
	discard: {
		title: '작성을 그만두시겠어요?',
		description: '삭제된 내용은 복구할 수 없어요.',
		cancel: '이어서 작성하기',
		confirm: '그만두기',
	},
	send: {
		title: '롤링페이퍼를 보낼까요?',
		description: '한 번 보낸 롤링페이퍼는 수정이 불가능해요. 작성 내용을 확인하고 전송해주세요!',
		cancel: '취소',
		confirm: '보내기',
	},
};

type ComposeConfirmationKind = keyof typeof confirmationCopy;

interface ComposeConfirmationProps {
	kind: ComposeConfirmationKind;
	children: ReactElement;
	onConfirm: () => void;
	isPending?: boolean;
}

export function ComposeConfirmation({
	kind,
	children,
	onConfirm,
	isPending,
}: ComposeConfirmationProps) {
	const cancelRef = useRef<HTMLButtonElement>(null);

	const copy = confirmationCopy[kind];
	const isDiscard = kind === 'discard';

	return (
		<Dialog>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogContent
				backdrop={{ bottom: dimModalEdge('var(--color-rp-night-bottom)') }}
				showCloseButton={false}
				data-rp-compose-confirmation=""
				className="top-auto bottom-[max(1.25rem,var(--spacing-safe-area-bottom))] left-[calc((100%-var(--removed-body-scroll-bar-size,0px)+var(--spacing-safe-area-left)-var(--spacing-safe-area-right))/2)] w-[calc(100%-2rem-var(--removed-body-scroll-bar-size,0px)-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] max-w-[calc(var(--container-lg)-2rem-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] translate-y-0 gap-5 rounded-2xl p-5"
				onOpenAutoFocus={(event) => {
					event.preventDefault();
					cancelRef.current?.focus({ preventScroll: true });
				}}
			>
				<DialogHeader className="gap-2 text-left">
					<DialogTitle className="text-[22px]/[30px] font-bold">{copy.title}</DialogTitle>
					<DialogDescription className="text-[14px]/[20px] font-medium">
						{copy.description}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					{isDiscard ? (
						<Button variant="assistive" size="lg" onClick={onConfirm}>
							{copy.confirm}
						</Button>
					) : (
						<DialogClose asChild>
							<Button variant="assistive" size="lg" ref={cancelRef}>
								{copy.cancel}
							</Button>
						</DialogClose>
					)}
					{isDiscard ? (
						<DialogClose asChild>
							<Button variant="secondary" size="lg" ref={cancelRef}>
								{copy.cancel}
							</Button>
						</DialogClose>
					) : (
						<DialogClose asChild>
							<Button variant="secondary" size="lg" onClick={onConfirm} disabled={isPending}>
								{copy.confirm}
							</Button>
						</DialogClose>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
