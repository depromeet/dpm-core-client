'use client';

import type { ReactElement } from 'react';
import {
	Button,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogOverlay,
	DialogPortal,
	DialogTitle,
	DialogTrigger,
} from '@depromeet/dpm-system';

interface WithdrawDialogProps {
	children: ReactElement;
}

// TODO: 탈퇴 API 연동
export function WithdrawDialog({ children }: WithdrawDialogProps) {
	return (
		<Dialog>
			<DialogTrigger asChild>{children}</DialogTrigger>
			<DialogPortal>
				<DialogOverlay className="bg-rp-background-dimmer-night" />
			</DialogPortal>
			<DialogContent
				showOverlay={false}
				showCloseButton={false}
				className="top-auto bottom-[max(1.25rem,var(--spacing-safe-area-bottom))] left-[calc((100%-var(--removed-body-scroll-bar-size,0px)+var(--spacing-safe-area-left)-var(--spacing-safe-area-right))/2)] w-[calc(100%-2.5rem-var(--removed-body-scroll-bar-size,0px)-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] max-w-[calc(var(--container-lg)-2.5rem-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] translate-y-0 gap-5 p-5"
			>
				<DialogHeader className="gap-2 text-left">
					<DialogTitle className="text-[1.375rem]/[1.875rem] font-bold tracking-[-0.02em]">
						정말 탈퇴할까요?
					</DialogTitle>
					<DialogDescription className="text-label-tertiary">
						받은 롤링페이퍼와 내 초대장은 사라지고 되돌릴 수 없어요. 친구에게 써준 롤링페이퍼는 ‘알
						수 없는 사용자’로 남아요.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose asChild>
						<Button type="button" size="lg" variant="assistive">
							그만두기
						</Button>
					</DialogClose>
					<DialogClose asChild>
						<Button type="button" size="lg" variant="none" className="bg-rp-red text-label-inverse">
							탈퇴하기
						</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
