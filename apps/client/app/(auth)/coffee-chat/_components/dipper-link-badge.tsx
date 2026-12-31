'use client';

import Image, { type StaticImageData } from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@dpm-core/utils/cn';

import behanceLogo from '@/assets/images/coffee-chat/links/behance.svg';
import githubLogo from '@/assets/images/coffee-chat/links/github.svg';
import linkedinLogo from '@/assets/images/coffee-chat/links/linkedin.svg';
import notionLogo from '@/assets/images/coffee-chat/links/notion.svg';
import velogLogo from '@/assets/images/coffee-chat/links/velog.svg';
import { LinkIcon } from '@/components/coffee-chat/icons';
import { useOpenExternalUrl } from '@/hooks/use-open-external-url';

import type { DipperLink, KnownLinkService } from '../_lib/dipper-card';

const KNOWN_LINK_LOGOS = {
	GITHUB: githubLogo,
	LINKEDIN: linkedinLogo,
	BEHANCE: behanceLogo,
	VELOG: velogLogo,
	NOTION: notionLogo,
} as const satisfies Record<KnownLinkService, StaticImageData>;

/**
 * 명함 헤더의 링크 배지 (Figma 배지 · 소셜 로고, 34 · 탭 영역 44)
 * 알려진 서비스는 로고, 그 밖은 사이트 파비콘, 파비콘을 못 불러오면 링크 아이콘이에요.
 * 누르면 인앱 브라우저가 아니라 외부 브라우저로 열어요.
 */
export const DipperLinkBadge = ({ link }: { link: DipperLink }) => {
	const { openExternalUrl } = useOpenExternalUrl();

	return (
		<button
			type="button"
			aria-label={`${link.label} 열기`}
			onClick={() => openExternalUrl(link.url)}
			className="-m-[5px] flex size-11 cursor-pointer items-center justify-center rounded-full"
		>
			{link.kind === 'known' ? (
				<Image
					src={KNOWN_LINK_LOGOS[link.service]}
					alt=""
					width={34}
					height={34}
					className="size-[34px] rounded-full"
				/>
			) : (
				<FaviconBadge origin={link.origin} />
			)}
		</button>
	);
};

type FaviconStatus = 'loading' | 'loaded' | 'failed';

const FAVICON_TIMEOUT_MS = 4000;

const FaviconBadge = ({ origin }: { origin: string }) => {
	const [status, setStatus] = useState<FaviconStatus>('loading');
	const imageRef = useRef<HTMLImageElement>(null);

	// 하이드레이션 전에 이미 실패했거나 불러온 이미지는 이벤트가 다시 오지 않아서 직접 확인해요.
	useEffect(() => {
		const image = imageRef.current;
		if (!image?.complete) return;
		setStatus(image.naturalWidth > 0 ? 'loaded' : 'failed');
	}, []);

	// 응답이 오지 않는 사이트도 있어서, 일정 시간 안에 못 불러오면 링크 아이콘으로 바꿔요.
	useEffect(() => {
		if (status !== 'loading') return;
		const timer = window.setTimeout(() => setStatus('failed'), FAVICON_TIMEOUT_MS);
		return () => window.clearTimeout(timer);
	}, [status]);

	if (status === 'failed') return <LinkFallbackBadge />;

	return (
		<span
			className={cn(
				'relative flex size-[34px] items-center justify-center overflow-hidden rounded-full',
				status === 'loading' ? 'animate-pulse bg-white/20' : 'border border-gray-500/20 bg-white',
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
				onLoad={() => setStatus('loaded')}
				onError={() => setStatus('failed')}
				className={cn('size-[21px] object-contain', status === 'loading' && 'opacity-0')}
			/>
		</span>
	);
};

const LinkFallbackBadge = () => (
	<span className="flex size-[34px] items-center justify-center rounded-full border border-[#D6DCFF] bg-[#EFF3FF] text-[#5E83FE]">
		<LinkIcon />
	</span>
);
