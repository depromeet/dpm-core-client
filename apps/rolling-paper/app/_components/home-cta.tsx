'use client';

import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import { Button } from '@/shared/components/ui';
import { InvitationShareBottomSheet } from '@/shared/invitation';
import { KakaoStartFooter } from '@/shared/kakao';
import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

const homeFooterBackground = '[--rp-wide-background-image:var(--background-image-rp-footer-blush)]';

// TODO: 유저 값에 따라서 텍스트 다르게 보여주기
// GET /v3/rolling-papers/me의 isDeeper로 디퍼/외부인 화면을 분기 처리
const audience = 'non-dipper' as 'guest' | 'dipper' | 'non-dipper';
const unreadCount = 2;

export function HomeCta() {
	// TODO: 유저 인증 여기서 하고, readCount 보여주기
	// 유저 확인하는동안 버튼 스켈레톤으로 보여주기

	if (audience === 'guest') {
		return <KakaoStartFooter source="home" className={cn('pt-7', homeFooterBackground)} />;
	}

	return (
		<AppLayout.Footer className={cn('pt-11', homeFooterBackground)}>
			{audience === 'non-dipper' ? (
				<InvitationShareBottomSheet>
					<Button type="button" variant="navy">
						초대장 보내기
					</Button>
				</InvitationShareBottomSheet>
			) : (
				<Button asChild variant="navy">
					<Link href="/members">롤링페이퍼 쓰기</Link>
				</Button>
			)}
			<Button asChild variant="sora" className="gap-1">
				<Link href="/me">
					내 롤링페이퍼
					{unreadCount > 0 ? (
						<Txt
							as="span"
							variant="caption1"
							weight="bold"
							aria-label={`새 롤링페이퍼 ${unreadCount}개`}
							className="bg-rp-navy text-rp-accent-normal grid size-4 place-items-center rounded-full"
						>
							{unreadCount}
						</Txt>
					) : null}
				</Link>
			</Button>
		</AppLayout.Footer>
	);
}
