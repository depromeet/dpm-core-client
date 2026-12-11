'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';
import { useQuery } from '@tanstack/react-query';

import inviteRibbonFallback from '@/public/animations/invite-ribbon-fallback.png';
import { type InvitationPreviewResponse, rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Button } from '@/shared/components/ui';
import { useMyInfo } from '@/shared/hooks';
import { getInvitationPath, getInvitationRollingPapersPath } from '@/shared/invitation';
import { KakaoStartButton } from '@/shared/kakao';
import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';
import { useAppSessionReady } from '@/shared/webview';

import styles from './invitation-page.module.css';
import { SelfInvitationRedirect } from './self-invitation-redirect';

const invitationButtonClassName = 'min-h-12 px-3 text-center wrap-break-word whitespace-normal';

interface InvitationPageProps {
	slug: string;
	invitation: InvitationPreviewResponse;
}

export function InvitationPage({ slug, invitation }: InvitationPageProps) {
	const isAppSessionReady = useAppSessionReady();
	const { data: member, isGuest, isPending } = useMyInfo(isAppSessionReady);
	const { data, isFetching } = useQuery({
		...rollingPaperQueries.invitationPreview(slug),
		initialData: invitation,
		enabled: Boolean(member),
	});
	const { ownerName: name, receivedCount, isMine } = data;
	const isCheckingInvitation = isPending || isFetching;
	const shouldRedirectToMyRollingPaper = Boolean(member) && isMine && !isCheckingInvitation;
	const shouldShowLogin = isGuest || isPending;
	const canOpenRollingPaper = !shouldShowLogin && !isCheckingInvitation;

	if (shouldRedirectToMyRollingPaper) {
		return <SelfInvitationRedirect />;
	}

	return (
		<>
			<picture className="pointer-events-none absolute inset-x-0 top-0 z-1 mx-auto h-dvh max-w-lg">
				<source
					media="(prefers-reduced-motion: no-preference)"
					srcSet="/animations/invite-ribbon.webp"
					type="image/webp"
				/>
				<Image
					src={inviteRibbonFallback}
					alt=""
					className="h-full w-full object-contain object-top"
					unoptimized
				/>
			</picture>
			<div
				className={cn(
					styles.message,
					'relative z-2 flex flex-col items-center gap-5.25 px-4 pt-[48dvh] pb-8 text-center',
				)}
			>
				<div className="flex w-full flex-col items-center gap-3">
					<Txt
						as="p"
						variant="caption1"
						weight="semibold"
						className="bg-rp-cream-a14 rounded-full px-2 py-1"
					>
						롤링페이퍼 초대장
					</Txt>
					<Txt as="h1" variant="headline1" weight="bold" className="max-w-full wrap-break-word">
						{name}님이
						<br />
						롤링페이퍼를 기다려요
					</Txt>
					<Txt
						as="p"
						variant="body2"
						weight="medium"
						className="max-w-full tracking-[-0.02em] wrap-break-word"
					>
						크리스마스를 기념해 {name}님에게
						<br />
						따뜻한 한마디를 남겨주세요
					</Txt>
				</div>
				<Txt as="p" variant="body2" className="flex min-h-10 items-center justify-center">
					<span>
						지금까지 <span className="font-semibold">{receivedCount}</span>개의 롤링페이퍼를
						받았어요
					</span>
				</Txt>
			</div>
			<AppLayout.Footer className="gap-0 bg-[linear-gradient(to_bottom_in_oklab,transparent,color-mix(in_oklab,var(--color-rp-blush-100)_90%,transparent)_40%)] pt-5">
				{shouldShowLogin ? (
					<KakaoStartButton invitationPath={getInvitationPath(slug)} disabled={isPending} />
				) : null}
				{canOpenRollingPaper ? (
					<Button asChild variant="navy" className={invitationButtonClassName}>
						<Link href={getInvitationRollingPapersPath(slug)}>{name}님 롤링페이퍼 보러가기</Link>
					</Button>
				) : null}
				<Link href="/" className="text-rp-navy flex min-h-10 items-center justify-center">
					<Txt as="span" variant="body2" weight="semibold">
						롤링페이퍼 홈으로
					</Txt>
				</Link>
			</AppLayout.Footer>
		</>
	);
}
