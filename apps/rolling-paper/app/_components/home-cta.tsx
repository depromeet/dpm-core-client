'use client';

import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import type { MyInfoResponse } from '@/shared/api/rolling-paper';
import { Button } from '@/shared/components/ui';
import { InvitationShareBottomSheet } from '@/shared/invitation';
import { KakaoStartButton } from '@/shared/kakao';
import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

const homeFooterBackground = '[--rp-wide-background-image:var(--background-image-rp-footer-blush)]';

interface HomeCtaProps {
	member: MyInfoResponse | null;
	isBeforeEvent: boolean;
}

export function HomeCta({ member, isBeforeEvent }: HomeCtaProps) {
	// 유저 확인하는동안 버튼 스켈레톤으로 보여주기
	if (isBeforeEvent) {
		return (
			<AppLayout.Footer className="pt-11">
				<Button type="button" variant="gradient" disabled>
					이벤트 기간이 아니에요
				</Button>
			</AppLayout.Footer>
		);
	}

	if (!member) {
		return (
			<AppLayout.Footer className={cn('pt-7', homeFooterBackground)}>
				<KakaoStartButton />
			</AppLayout.Footer>
		);
	}

	return (
		<AppLayout.Footer className={cn('pt-11', homeFooterBackground)}>
			{/* GET /v1/rolling-papers/me의 isDeeper로 디퍼/외부인 화면을 분기 처리 */}
			{member.isDeeper ? (
				<Button asChild variant="navy">
					<Link href="/members">롤링페이퍼 쓰기</Link>
				</Button>
			) : (
				<InvitationShareBottomSheet memberName={member.name}>
					<Button type="button" variant="navy">
						초대장 보내기
					</Button>
				</InvitationShareBottomSheet>
			)}
			<Button asChild variant="sora" className="gap-1">
				<Link href="/me">
					내 롤링페이퍼
					{member.newCount > 0 ? (
						<Txt
							as="span"
							variant="caption1"
							weight="bold"
							aria-label={`새 롤링페이퍼 ${member.newCount}개`}
							className="bg-rp-navy text-rp-accent-normal grid size-4 place-items-center rounded-full"
						>
							{member.newCount}
						</Txt>
					) : null}
				</Link>
			</Button>
		</AppLayout.Footer>
	);
}
