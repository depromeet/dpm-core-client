'use client';

import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { useState } from 'react';
import { Txt } from '@depromeet/dpm-system';
import { useQuery } from '@tanstack/react-query';

import inviteRibbonFallback from '@/public/animations/invite-ribbon-fallback.png';
import { getApiErrorStatus } from '@/shared/api';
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
	initialGuest: boolean;
}

export function InvitationPage({ slug, invitation, initialGuest }: InvitationPageProps) {
	const isAppSessionReady = useAppSessionReady();
	const member = useMyInfo(isAppSessionReady, { initialGuest, throwOnError: false });
	const canCheckInvitation = isAppSessionReady && member.isSuccess && Boolean(member.data);
	const preview = useQuery({
		...rollingPaperQueries.invitationPreview(slug),
		initialData: invitation,
		enabled: canCheckInvitation,
		throwOnError: false,
	});
	const { ownerName: name, receivedCount, isMine } = preview.data;

	const previewStatus = canCheckInvitation ? getApiErrorStatus(preview.error) : null;
	const isInvalidInvitation = previewStatus === 400 || previewStatus === 404;
	const hasMemberError = member.isError && !member.isGuest;
	const hasPreviewError = canCheckInvitation && preview.isError && previewStatus !== 401;
	const isCheckingMember = !isAppSessionReady || member.isPending || member.isFetching;
	const isChecking = isCheckingMember || preview.isFetching;
	const shouldShowRetry = !isChecking && (hasMemberError || hasPreviewError);
	const shouldShowLogin =
		!isChecking && !shouldShowRetry && (member.isGuest || previewStatus === 401);
	const canOpenRollingPaper = !isChecking && canCheckInvitation && preview.isSuccess;

	// 움직이는 봉투를 불러오지 못하면 <source>를 빼서 멈춘 봉투 이미지로 대신 보여준다.
	const [hasEnvelopeAnimationError, setHasEnvelopeAnimationError] = useState(false);
	const handleEnvelopeError = () => setHasEnvelopeAnimationError(true);
	// 하이드레이션 전에 이미 실패한 경우에는 onError가 오지 않으므로 붙는 시점에 한 번 확인한다.
	const checkEnvelopeLoaded = (image: HTMLImageElement | null) => {
		if (image?.complete && image.naturalWidth === 0) {
			setHasEnvelopeAnimationError(true);
		}
	};

	if (isInvalidInvitation) {
		notFound();
	}

	if (canOpenRollingPaper && isMine) {
		return <SelfInvitationRedirect />;
	}

	return (
		<>
			<div className="flex flex-col items-center px-4 pt-[clamp(2rem,18dvh,10.5rem)] pb-3 text-center">
				<div className="flex w-full flex-col items-center gap-3">
					<Txt
						as="p"
						variant="caption1"
						weight="semibold"
						className={cn('bg-rp-cream-a14 rounded-full px-2 py-1', styles.delayedText)}
					>
						롤링페이퍼 초대장
					</Txt>
					<Txt
						as="h1"
						variant="headline1"
						weight="bold"
						className={cn('max-w-full wrap-break-word', styles.delayedText)}
					>
						{name}님이
						<br />
						롤링페이퍼를 기다려요
					</Txt>
					<Txt
						as="p"
						variant="body2"
						weight="medium"
						className={cn('max-w-full tracking-[-0.02em] wrap-break-word', styles.delayedText)}
					>
						크리스마스를 기념해 {name}님에게
						<br />
						따뜻한 한마디를 남겨주세요
					</Txt>
				</div>
				<picture className={styles.envelope}>
					{hasEnvelopeAnimationError ? null : (
						<source
							media="(prefers-reduced-motion: no-preference)"
							srcSet="/animations/invite-ribbon.webp"
							type="image/webp"
						/>
					)}
					<Image
						ref={checkEnvelopeLoaded}
						src={inviteRibbonFallback}
						alt=""
						className={styles.envelopeImage}
						unoptimized
						onError={handleEnvelopeError}
					/>
				</picture>
				<Txt
					as="p"
					variant="body2"
					className={cn('flex min-h-10 items-center justify-center', styles.delayedText)}
				>
					<span>
						지금까지 <span className="font-semibold">{receivedCount}</span>개의 롤링페이퍼를
						받았어요
					</span>
				</Txt>
			</div>
			<AppLayout.Footer className="gap-0 bg-[linear-gradient(to_bottom_in_oklab,transparent,color-mix(in_oklab,var(--color-rp-blush-100)_90%,transparent)_40%)] pt-5">
				{isChecking ? (
					<Button type="button" variant="navy" disabled>
						{isCheckingMember ? '로그인을 확인하고 있어요' : '초대장을 확인하고 있어요'}
					</Button>
				) : null}
				{shouldShowRetry ? (
					<>
						<Txt as="p" variant="body2" className="text-rp-navy mb-2 text-center">
							{hasMemberError ? '로그인 상태를 확인하지 못했어요' : '초대장을 확인하지 못했어요'}
						</Txt>
						<Button
							type="button"
							variant="navy"
							onClick={() => (hasMemberError ? member.refetch() : preview.refetch())}
						>
							다시 시도
						</Button>
					</>
				) : null}
				{shouldShowLogin ? <KakaoStartButton invitationPath={getInvitationPath(slug)} /> : null}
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
