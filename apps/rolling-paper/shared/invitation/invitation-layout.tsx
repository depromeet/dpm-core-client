'use client';

import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import inviteRibbonFallback from '@/public/animations/invite-ribbon-fallback.png';
import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

import styles from './invitation-layout.module.css';

interface InvitationLayoutProps {
	title: ReactNode;
	description: ReactNode;
	caption: ReactNode;
	illustration?: ReactNode;
	children: ReactNode;
}

export function InvitationLayout({
	title,
	description,
	caption,
	illustration,
	children,
}: InvitationLayoutProps) {
	const textClassName = illustration ? undefined : styles.delayedText;

	// 봉투 애니메이션 로드 실패 시 <source>를 제거해 정지 이미지를 표시함
	const [hasEnvelopeAnimationError, setHasEnvelopeAnimationError] = useState(false);

	// 하이드레이션 전 로드 실패 시 onError가 호출되지 않아 마운트 시점에 이미지 상태를 확인함
	const checkEnvelopeLoaded = (image: HTMLImageElement | null) => {
		if (image?.complete && image.naturalWidth === 0) {
			setHasEnvelopeAnimationError(true);
		}
	};

	return (
		<>
			<div className="flex flex-col items-center px-4 pt-[clamp(2rem,18dvh,10.5rem)] pb-3 text-center">
				<div className="flex w-full flex-col items-center gap-3">
					<Txt
						as="p"
						variant="caption1"
						weight="semibold"
						className={cn('bg-rp-cream-a14 rounded-full px-2 py-1', textClassName)}
					>
						롤링페이퍼 초대장
					</Txt>
					<Txt
						as="h1"
						variant="headline1"
						weight="bold"
						className={cn('max-w-full wrap-break-word', textClassName)}
					>
						{title}
					</Txt>
					<Txt
						as="p"
						variant="body2"
						weight="medium"
						className={cn('max-w-full tracking-[-0.02em] wrap-break-word', textClassName)}
					>
						{description}
					</Txt>
				</div>
				{illustration ?? (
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
							onError={() => setHasEnvelopeAnimationError(true)}
						/>
					</picture>
				)}
				<Txt
					as="p"
					variant="body2"
					className={cn('flex min-h-10 items-center justify-center', textClassName)}
				>
					{caption}
				</Txt>
			</div>
			<AppLayout.Footer className="gap-0 bg-[linear-gradient(to_bottom_in_oklab,transparent,color-mix(in_oklab,var(--color-rp-blush-100)_90%,transparent)_40%)] pt-5">
				{children}
				<Link href="/" className="text-rp-navy flex min-h-10 items-center justify-center">
					<Txt as="span" variant="body2" weight="semibold">
						롤링페이퍼 홈으로
					</Txt>
				</Link>
			</AppLayout.Footer>
		</>
	);
}
