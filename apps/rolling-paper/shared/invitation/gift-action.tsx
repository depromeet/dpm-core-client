'use client';

import Link from 'next/link';

import { Button } from '@/shared/components/ui';
import { KakaoStartButton } from '@/shared/kakao';
import { cn } from '@/shared/utils';

import { getGiftPath } from './invitation';
import { InvitationShareTrigger } from './invitation-share-trigger';
import type { useGift } from './use-gift';

export const giftMessage = {
	CHECKING: '롤링페이퍼를 확인하고 있어요',
	MISSING: '유효하지 않은 롤링페이퍼 링크예요',
	MINE: '내가 보낸 롤링페이퍼예요',
	CLAIMED_BY_OTHER: (
		<>
			아쉽지만 다른 친구가 먼저 받아갔어요
			<br />
			다른 친구들과 롤링페이퍼를 주고받아요
		</>
	),
	EVENT_CLOSED: '롤링페이퍼를 받을 수 있는 기간이 아니에요',
	ERROR: '롤링페이퍼를 확인하지 못했어요',
	LOGIN: '로그인하고 수령 여부를 확인해보세요',
	CLAIMED_BY_ME: '내 롤링페이퍼에서 열어보세요',
	CLAIMABLE: '롤링페이퍼를 받고 있어요',
};

interface GiftActionProps {
	gift: ReturnType<typeof useGift>;
	variant: 'navy' | 'gradient';
	loginLabel?: string;
}

export function GiftAction({
	gift,
	variant,
	loginLabel = '카카오로 시작하고 읽어보기',
}: GiftActionProps) {
	switch (gift.status) {
		case 'LOGIN':
			return <KakaoStartButton invitationPath={getGiftPath(gift.token)} label={loginLabel} />;
		case 'ERROR':
			return (
				<Button variant={variant} type="button" onClick={gift.retry}>
					다시 시도
				</Button>
			);
		case 'CLAIMED_BY_ME':
			return (
				<Button asChild variant={variant} className="gap-1">
					<Link
						replace
						href={gift.rollingPaperId ? `/me?rollingPaperId=${gift.rollingPaperId}` : '/me'}
					>
						내 롤링페이퍼
						{gift.isNew ? (
							<span
								className={cn(
									'grid size-4 place-items-center rounded-full text-xs font-bold',
									variant === 'navy'
										? 'bg-rp-cream text-rp-navy'
										: 'bg-rp-navy text-rp-accent-normal',
								)}
							>
								1
							</span>
						) : null}
					</Link>
				</Button>
			);
		case 'CLAIMED_BY_OTHER':
			return (
				<InvitationShareTrigger>
					<Button type="button" variant={variant}>
						나도 초대장 보내기
					</Button>
				</InvitationShareTrigger>
			);
		default:
			return null;
	}
}
