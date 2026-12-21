'use client';

import type { GiftPreviewResponse } from '@/shared/api/rolling-paper';
import { GiftAction, giftMessage, InvitationLayout, useGift } from '@/shared/invitation';

interface GiftPageProps {
	token: string;
	gift: GiftPreviewResponse;
	initialGuest: boolean;
}

export function GiftPage({ token, gift, initialGuest }: GiftPageProps) {
	const result = useGift({ token, initialGuest, gift });
	const isWaiting = result.status === 'LOGIN' && gift.state === 'CLAIMABLE';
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
