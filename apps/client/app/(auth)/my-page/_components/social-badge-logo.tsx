'use client';

import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@dpm-core/utils/cn';

import behanceLogo from '@/assets/images/coffee-chat/links/behance.svg';
import githubLogo from '@/assets/images/coffee-chat/links/github.svg';
import linkedinLogo from '@/assets/images/coffee-chat/links/linkedin.svg';
import velogLogo from '@/assets/images/coffee-chat/links/velog.svg';
import instagramLogo from '@/assets/images/social-badge/instagram.png';
import notionLogo from '@/assets/images/social-badge/notion.png';
import tistoryLogo from '@/assets/images/social-badge/tistory.png';
import { LinkIcon } from '@/components/coffee-chat/icons';

import type { SocialLink, SocialService } from '../_lib/social-badge';

const BASE_CLASS_NAME =
	'flex size-[34px] shrink-0 items-center justify-center overflow-hidden rounded-full';

const SERVICE_LOGOS = {
	GITHUB: { src: githubLogo, imageClassName: 'size-[34px]' },
	LINKEDIN: { src: linkedinLogo, imageClassName: 'size-[34px]' },
	BEHANCE: { src: behanceLogo, imageClassName: 'size-[34px]' },
	VELOG: { src: velogLogo, imageClassName: 'size-[34px]' },
	INSTAGRAM: {
		src: instagramLogo,
		className: 'border border-line-normal bg-white',
		imageClassName: 'size-8 rounded-full',
	},
	NOTION: {
		src: notionLogo,
		className: 'border border-line-normal bg-white',
		imageClassName: 'h-[21px] w-5 object-contain',
	},
	TISTORY: {
		src: tistoryLogo,
		className: 'border border-line-normal bg-[#EB531F]',
		imageClassName: 'size-7 rounded-full object-cover',
	},
} as const satisfies Record<
	SocialService,
	{ src: StaticImageData; className?: string; imageClassName: string }
>;

/** 소셜 배지 로고(34). 전용 로고가 없으면 파비콘, 파비콘을 못 불러오면 링크 아이콘이에요. */
export const SocialBadgeLogo = ({ link }: { link: SocialLink }) => {
	// 주소가 바뀌면 파비콘을 처음부터 다시 불러와요.
	if (!link.service) return <FaviconLogo key={link.origin} origin={link.origin} />;

	const logo: { src: StaticImageData; className?: string; imageClassName: string } =
		SERVICE_LOGOS[link.service];

	return (
		<span className={cn(BASE_CLASS_NAME, logo.className)}>
			<Image src={logo.src} alt="" width={34} height={34} className={logo.imageClassName} />
		</span>
	);
};

export const SocialBadgeLogoSkeleton = () => (
	<span className={cn(BASE_CLASS_NAME, 'animate-pulse bg-background-heavy')} />
);

const FAVICON_TIMEOUT_MS = 2000;

const FaviconLogo = ({ origin }: { origin: string }) => {
	const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');
	const imageRef = useRef<HTMLImageElement>(null);

	// 하이드레이션 전에 끝난 이미지는 이벤트가 다시 오지 않아서 직접 확인해요.
	useEffect(() => {
		const image = imageRef.current;
		if (!image?.complete) return;
		setStatus(image.naturalWidth > 0 ? 'loaded' : 'failed');
	}, []);

	useEffect(() => {
		if (status !== 'loading') return;
		const timer = window.setTimeout(() => setStatus('failed'), FAVICON_TIMEOUT_MS);
		return () => window.clearTimeout(timer);
	}, [status]);

	if (status === 'failed') {
		return (
			<span
				data-testid="link-fallback-logo"
				className={cn(
					BASE_CLASS_NAME,
					'border border-[#D6DCFF] bg-primary-extralight text-primary-normal',
				)}
			>
				<LinkIcon />
			</span>
		);
	}

	return (
		<span
			className={cn(
				BASE_CLASS_NAME,
				status === 'loading'
					? 'animate-pulse bg-background-heavy'
					: 'border border-line-normal bg-white',
			)}
		>
			{/* 사이트마다 주소가 달라서 next/image 대신 img로 그려요. */}
			{/* oxlint-disable-next-line nextjs/no-img-element */}
			<img
				ref={imageRef}
				src={`${origin}/favicon.ico`}
				alt=""
				width={21}
				height={21}
				referrerPolicy="no-referrer"
				onLoad={() => setStatus('loaded')}
				onError={() => setStatus('failed')}
				className={cn('size-[21px] object-contain', status === 'loading' && 'opacity-0')}
			/>
		</span>
	);
};
