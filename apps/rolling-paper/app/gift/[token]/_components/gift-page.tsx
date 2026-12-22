'use client';

import Image from 'next/image';

import cryingDuck from '@/public/crying-duck.webp';
import type { GiftPreviewResponse } from '@/shared/api/rolling-paper';
import { GiftAction, giftMessage, InvitationLayout, useGift } from '@/shared/invitation';

interface GiftPageProps {
	token: string;
	gift: GiftPreviewResponse;
	initialGuest: boolean;
}

export function GiftPage({ token, gift, initialGuest }: GiftPageProps) {
	const result = useGift({ token, initialGuest, gift });
	const isTaken =
		result.status === 'CLAIMED_BY_OTHER' ||
		(result.status === 'LOGIN' && gift.state === 'CLAIMED_BY_OTHER');
	const isWaiting = result.status === 'LOGIN' && gift.state === 'CLAIMABLE';

	if (isTaken) {
		return (
			<InvitationLayout
				title={
					<>
						앗, 다른 친구가
						<br />
						먼저 받아갔어요
					</>
				}
				description={
					<>
						아쉬워하지 말고 다른 친구들과
						<br />
						롤링페이퍼를 주고받아요
					</>
				}
				caption={result.status === 'LOGIN' ? '이미 받은 분은 로그인하면 볼 수 있어요' : null}
				illustration={
					<Image
						src={cryingDuck}
						alt=""
						className="mt-2 size-[min(15.5625rem,30.5dvh)] translate-x-5 -rotate-[6.73deg]"
						priority
						unoptimized
					/>
				}
			>
				<GiftAction gift={result} variant="navy" loginLabel="카카오로 시작하기" />
			</InvitationLayout>
		);
	}

	return (
		<InvitationLayout
			title={
				<>
					{gift.senderName}님이
					<br />
					롤링페이퍼를 남겼어요
				</>
			}
			description={
				isWaiting ? (
					<>
						가입하면 바로 열어볼 수 있어요
						<br />
						지금 확인해보세요
					</>
				) : (
					giftMessage[result.status]
				)
			}
			caption={
				isWaiting ? (
					<span>
						<span className="font-semibold">1</span>개의 롤링페이퍼가 기다리고 있어요
					</span>
				) : null
			}
		>
			<GiftAction gift={result} variant="navy" />
		</InvitationLayout>
	);
}
