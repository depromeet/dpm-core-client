'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';
import { useHasMounted } from '@/shared/hooks';
import { GiftAction, giftMessage, useGift } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { getSignupGiftToken } from '@/shared/rolling-paper';

import { useAuthMember } from '../../../_auth-member';
import { SignupCompleteFooter } from './signup-complete-footer';

interface GiftSignupCompleteProps {
	token: string;
}

interface SignupCompleteLayoutProps {
	description: ReactNode;
	action: ReactNode;
}

export function SignupCompletePage() {
	const hasMounted = useHasMounted();
	const member = useAuthMember();
	const ready = hasMounted && member !== null;
	const token = ready ? getSignupGiftToken() : null;
	if (token) {
		return <GiftSignupComplete token={token} />;
	}
	return (
		<SignupCompleteLayout
			description={
				ready ? (
					<>
						친구들에게 초대장을 보내고
						<br />
						롤링페이퍼를 받아보세요
					</>
				) : null
			}
			action={ready ? <SignupCompleteFooter /> : null}
		/>
	);
}

function GiftSignupComplete({ token }: GiftSignupCompleteProps) {
	const gift = useGift({ token });
	return (
		<SignupCompleteLayout
			description={
				gift.status === 'CLAIMED_BY_ME' ? (
					<>
						{gift.senderName}님이 보낸 롤링페이퍼가 도착했어요
						<br />내 롤링페이퍼에서 열어보세요
					</>
				) : (
					giftMessage[gift.status]
				)
			}
			action={<GiftAction gift={gift} variant="gradient" />}
		/>
	);
}

function SignupCompleteLayout({ description, action }: SignupCompleteLayoutProps) {
	return (
		<>
			<Snowfall />
			<div className="flex flex-col items-center gap-1 pt-[clamp(var(--spacing-safe-area-top),50dvh-18.625rem,10rem)] pb-5 text-center">
				<Image
					src="/signup-complete.gif"
					alt=""
					width={375}
					height={375}
					className="aspect-square h-auto w-full max-w-[min(23.4375rem,58dvh)]"
					priority
					unoptimized
				/>
				<div className="flex flex-col gap-3 px-4">
					<Txt as="h1" variant="headline1" weight="bold">
						가입을 완료했어요!
					</Txt>
					<Txt as="p" variant="body2" weight="medium" className="min-h-10 wrap-break-word">
						{description}
					</Txt>
				</div>
			</div>
			{action ? (
				<AppLayout.Footer className="gap-0 bg-(image:--background-image-rp-footer-night) pt-5">
					{action}
					<Link
						href="/"
						className="text-rp-label-night-accent flex min-h-10 items-center justify-center"
					>
						<Txt as="span" variant="body2" weight="semibold">
							롤링페이퍼 홈으로
						</Txt>
					</Link>
				</AppLayout.Footer>
			) : null}
		</>
	);
}
