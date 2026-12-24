'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cloneElement, type ReactElement, type ButtonHTMLAttributes } from 'react';

import {
	Button,
	Drawer,
	DrawerContent,
	DrawerDescription,
	DrawerTitle,
	DrawerTrigger,
	DrawerClose,
} from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { useClarity } from '@/shared/providers/clarity';

import { useLetterShare } from './use-letter-share';

interface InvitationShareTriggerProps {
	children: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
}

export function InvitationShareTrigger({ children }: InvitationShareTriggerProps) {
	const { share, isSharing, isAppSessionReady } = useLetterShare();
	const { track } = useClarity();
	const isDisabled = children.props.disabled || isSharing || !isAppSessionReady;

	return (
		<Drawer noBodyStyles>
			<DrawerTrigger asChild>{cloneElement(children, { disabled: isDisabled })}</DrawerTrigger>
			<DrawerContent className="bg-rp-night-bottom text-rp-label-night mx-auto max-w-lg overflow-y-auto border-none pb-[calc(1.25rem+var(--spacing-safe-area-bottom))] after:hidden">
				<div className="flex flex-col px-4 pt-5">
					<div className="bg-rp-label-night mx-auto mb-3 h-1 w-10 rounded-full" />
					<DrawerTitle className="text-rp-label-night text-xl/7 font-bold">
						이제 초대장을 보낼 때<br />
						롤페를 같이 보낼 수 있어요!
					</DrawerTitle>
					<DrawerDescription className="text-rp-label-night mt-2 text-sm/5 font-medium">
						친구가 링크로 가입하면 내 롤페를 바로 열어볼 수 있어요
					</DrawerDescription>
					<div className="relative mx-auto my-3 aspect-[337.5/180] w-[calc(100%-1.75rem)] max-w-[19.6875rem] overflow-hidden">
						<Image
							src="/animations/send-complete.gif"
							width={375}
							height={812}
							alt=""
							className="absolute top-0 left-1/2 h-auto w-[107%] max-w-none -translate-x-1/2 -translate-y-[24.1%]"
							unoptimized
						/>
					</div>
					<DrawerClose asChild>
						<Button asChild variant="gradient">
							<Link
								href="/invite/write"
								onClick={() => track(CLARITY_ACTION_ID.RP_INVITE.WITH_LETTER_CLICK)}
							>
								롤페와 함께 초대장 보내기
							</Link>
						</Button>
					</DrawerClose>
					<DrawerClose asChild>
						<button
							type="button"
							disabled={isDisabled}
							className="text-rp-label-night-accent mt-1 min-h-10 text-sm font-semibold"
							onClick={() => {
								track(CLARITY_ACTION_ID.RP_INVITE.LINK_ONLY_CLICK);
								share();
							}}
						>
							초대장 링크만 공유하기
						</button>
					</DrawerClose>
				</div>
			</DrawerContent>
		</Drawer>
	);
}
