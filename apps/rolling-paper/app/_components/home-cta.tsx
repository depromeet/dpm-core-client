'use client';

import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import type { MyInfoResponse } from '@/shared/api/rolling-paper';
import { DoubleChevronDown } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { InvitationShareTrigger } from '@/shared/invitation';
import { KakaoStartButton } from '@/shared/kakao';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/clarity';
import { cn } from '@/shared/utils';

import styles from './home-page.module.css';

interface HomeCtaProps {
	member: MyInfoResponse | null | undefined;
	onRetry?: () => void;
	isBeforeEvent: boolean;
	showGuideShortcut: boolean;
	onGuideScroll: () => void;
}

export function HomeCta({
	member,
	onRetry,
	isBeforeEvent,
	showGuideShortcut,
	onGuideScroll,
}: HomeCtaProps) {
	const { track } = useClarity();

	const guideShortcut = (
		<button
			type="button"
			aria-label="참여 방법 보기"
			aria-controls="home-participation"
			inert={!showGuideShortcut}
			data-visible={showGuideShortcut}
			onClick={onGuideScroll}
			className="absolute inset-x-0 bottom-full grid h-17.5 place-items-center bg-[linear-gradient(transparent,var(--color-rp-blush-50))] opacity-0 data-[visible=true]:opacity-100 motion-safe:transition-opacity motion-safe:duration-250 motion-safe:ease-[ease-out] motion-reduce:transition-none"
		>
			<DoubleChevronDown
				className={cn(
					'text-rp-night-950 size-7.75',
					showGuideShortcut && styles.guideShortcutBounce,
				)}
			/>
		</button>
	);

	if (isBeforeEvent) {
		return (
			<AppLayout.Footer className="bg-rp-blush-50">
				{guideShortcut}
				<Button type="button" variant="gradient" disabled>
					이벤트 기간이 아니에요
				</Button>
			</AppLayout.Footer>
		);
	}

	if (member === undefined) {
		return (
			<AppLayout.Footer className="bg-rp-blush-50">
				{guideShortcut}
				<Button type="button" variant="gradient" disabled={!onRetry} onClick={onRetry}>
					{onRetry ? '내 정보 다시 불러오기' : '내 정보를 확인하고 있어요'}
				</Button>
			</AppLayout.Footer>
		);
	}

	if (!member) {
		return (
			<AppLayout.Footer className="bg-rp-blush-50">
				{guideShortcut}
				<KakaoStartButton />
			</AppLayout.Footer>
		);
	}

	return (
		<AppLayout.Footer className="bg-rp-blush-50">
			{guideShortcut}
			{/* GET /v1/rolling-papers/me의 isDeeper로 디퍼/외부인 화면을 분기 처리 */}
			{member.isDeeper ? (
				<Button asChild variant="navy">
					<Link href="/members" onClick={() => track(CLARITY_ACTION_ID.RP_EVENT.WRITE_CLICK)}>
						롤링페이퍼 쓰기
					</Link>
				</Button>
			) : (
				<InvitationShareTrigger>
					<Button type="button" variant="navy">
						초대장 보내기
					</Button>
				</InvitationShareTrigger>
			)}
			<Button asChild variant="sora" className="gap-1">
				<Link href="/me" onClick={() => track(CLARITY_ACTION_ID.RP_EVENT.INBOX_CLICK)}>
					내 롤링페이퍼
					{member.newCount > 0 ? (
						<Txt
							as="span"
							variant="caption1"
							weight="bold"
							aria-label={`읽지 않은 롤링페이퍼 ${member.newCount}개`}
							className={cn(
								'bg-rp-navy text-rp-accent-normal grid h-4 place-items-center rounded-full leading-3.5',
								member.newCount < 10 ? 'w-4' : 'px-1 py-px',
							)}
						>
							{member.newCount >= 100 ? '+99' : member.newCount}
						</Txt>
					) : null}
				</Link>
			</Button>
		</AppLayout.Footer>
	);
}
