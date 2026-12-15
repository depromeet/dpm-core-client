'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { EventResponse, MyInfoResponse } from '@/shared/api/rolling-paper';
import { useMyInfo } from '@/shared/hooks';
import { AppLayoutContent } from '@/shared/layout';
import { cn } from '@/shared/utils';
import { useAppConfig, useAppSessionReady } from '@/shared/webview';
import { useAppWebViewActive } from '@/shared/webview/app-session-bootstrap';
import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import { HomeCta } from './home-cta';
import { HomeDepromeetBanner } from './home-depromeet-banner';
import { HomeHeader } from './home-header';
import { HomeHero } from './home-hero';
import { HomeNotice } from './home-notice';
import { HomeParticipateGuide } from './home-participate-guide';

interface HomePageProps {
	eventStatus: EventResponse['status'];
	eventPeriod: string;
	initialMember: MyInfoResponse | null | undefined;
	isWarmup: boolean;
}

export function HomePage({ eventStatus, eventPeriod, initialMember, isWarmup }: HomePageProps) {
	const [hasRevealedGuide, setHasRevealedGuide] = useState(false);
	const [showGuideShortcut, setShowGuideShortcut] = useState(true);
	const guideSectionRef = useRef<HTMLDivElement>(null);
	const guideTitleRef = useRef<HTMLHeadingElement>(null);
	const headerRef = useRef<HTMLElement>(null);
	const heroRef = useRef<HTMLDivElement>(null);
	const mailboxPosterRef = useRef<HTMLImageElement>(null);
	const deeperGuideImageRef = useRef<HTMLImageElement>(null);
	const guestGuideImageRef = useRef<HTMLImageElement>(null);
	const { isApp } = useAppConfig();
	const isAppSessionReady = useAppSessionReady();
	const isAppWebViewActive = useAppWebViewActive();
	const isBeforeEvent = eventStatus === 'BEFORE';
	const { data, isGuest, isMemberError, refetch, isFetching } = useMyInfo(isAppSessionReady, {
		throwOnError: false,
	});
	const confirmedMember = isMemberError ? undefined : data;
	const myInfo = isGuest ? null : confirmedMember;
	const member = isAppSessionReady ? myInfo : initialMember;
	const isDeeper = member?.isDeeper === true;
	const firstGuideImageRef = isDeeper ? deeperGuideImageRef : guestGuideImageRef;
	const showCta = isBeforeEvent || isAppSessionReady || member !== undefined;
	const canRenderActiveContent = !isWarmup || isAppWebViewActive;
	const canShowScreen =
		canRenderActiveContent &&
		(isBeforeEvent || (isAppSessionReady && (member !== undefined || isMemberError)));

	useLayoutEffect(() => {
		const updateScrollState = () => {
			const scrollTop = window.scrollY;
			if (scrollTop > 10) {
				setShowGuideShortcut(false);
				setHasRevealedGuide(true);
			} else if (scrollTop <= 0) {
				setShowGuideShortcut(true);
			}
		};

		updateScrollState();
		window.addEventListener('scroll', updateScrollState, { passive: true });
		return () => window.removeEventListener('scroll', updateScrollState);
	}, []);

	const handleGuideScroll = () => {
		const guideSection = guideSectionRef.current;
		const title = guideTitleRef.current;
		if (!guideSection || !title) {
			return;
		}

		setHasRevealedGuide(true);
		requestAnimationFrame(() => {
			title.focus({ preventScroll: true });
			guideSection.scrollIntoView({
				behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
					? 'instant'
					: 'smooth',
				block: 'start',
			});
		});
	};

	useLayoutEffect(() => {
		const header = headerRef.current;
		const hero = heroRef.current;
		if (!header || !hero) {
			return;
		}

		const themeColor = isApp
			? null
			: document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
		const initialThemeColor = themeColor?.content;
		let headerHeight = 0;
		let heroObserver: IntersectionObserver | undefined;
		const updateHeaderColor = (heroBottom: number) => {
			const isOverGuide = heroBottom <= headerHeight;
			header.toggleAttribute('data-over-guide', isOverGuide);
			if (themeColor) {
				themeColor.content = isOverGuide ? '#ffebeb' : '#02071c';
			}
		};

		const observeHero = () => {
			const nextHeaderHeight = header.getBoundingClientRect().height;
			if (headerHeight === nextHeaderHeight) {
				return;
			}

			headerHeight = nextHeaderHeight;
			updateHeaderColor(hero.getBoundingClientRect().bottom);
			heroObserver?.disconnect();
			heroObserver = new IntersectionObserver(
				([entry]) => {
					if (entry) {
						updateHeaderColor(entry.boundingClientRect.bottom);
					}
				},
				{ rootMargin: `-${headerHeight}px 0px 0px` },
			);
			heroObserver.observe(hero);
		};

		observeHero();
		const headerObserver = new ResizeObserver(observeHero);
		headerObserver.observe(header, { box: 'border-box' });

		return () => {
			headerObserver.disconnect();
			heroObserver?.disconnect();
			if (themeColor && initialThemeColor !== undefined) {
				themeColor.content = initialThemeColor;
			}
		};
	}, [isApp]);

	useEffect(() => {
		if (!isApp || !canShowScreen) {
			return;
		}

		const poster = mailboxPosterRef.current;
		const firstGuideImage = firstGuideImageRef.current;
		if (!poster || !firstGuideImage) {
			return;
		}

		let isCancelled = false;
		let cancelScreenReady: (() => void) | undefined;

		// 첫 화면 이미지를 기다리되, 로드 실패 시에도 홈 진입은 막지 않음
		void Promise.allSettled([poster.decode(), firstGuideImage.decode()]).then(() => {
			if (!isCancelled) {
				cancelScreenReady = notifyScreenReady();
			}
		});

		return () => {
			isCancelled = true;
			cancelScreenReady?.();
		};
	}, [isApp, canShowScreen, firstGuideImageRef]);

	return (
		<>
			<HomeHeader ref={headerRef} showMyPage={!isBeforeEvent && member?.isDeeper === false} />
			<div
				ref={heroRef}
				className={cn(
					'relative isolate bg-(image:--background-image-rp-kv)',
					// 헤더는 히어로 위에 겹치고 푸터 높이에는 화살표가 포함되지 않음.
					// 브라우저 툴바가 접힐 때 늘어나는 푸터 여백은 히어로 높이에 반영하지 않음.
					'-mt-(--home-header-height) h-[calc(100svh-var(--app-layout-footer-height)+min(100lvh-100svh,var(--app-layout-footer-safe-area-padding)))] min-h-[calc(var(--home-header-height)+300px)] pt-(--home-header-height) [--home-header-height:calc(3rem+var(--spacing-safe-area-top))]',
				)}
			>
				<HomeHero
					eventPeriod={eventPeriod}
					mailboxPosterRef={mailboxPosterRef}
					isFooterReady={showCta}
					shouldAnimateMailbox={canRenderActiveContent}
				/>
				<div className="from-rp-blush-50/0 to-rp-blush-50 pointer-events-none absolute inset-x-0 bottom-0 h-17.5 bg-linear-to-b" />
			</div>
			{/* 안내 상단 여백 28px 중 12px가 헤더 뒤로 들어가면 제목 앞에 16px가 남습니다. */}
			<div
				ref={guideSectionRef}
				className="bg-rp-blush-50 relative z-10 scroll-mt-[calc(3rem+var(--spacing-safe-area-top)-0.75rem)] rounded-t-[20px]"
			>
				<AppLayoutContent>
					<div
						id="home-participation"
						inert={!hasRevealedGuide}
						data-revealed={hasRevealedGuide}
						className="translate-y-8 opacity-0 data-[revealed=true]:translate-y-0 data-[revealed=true]:opacity-100 motion-safe:transition-[opacity,translate] motion-safe:duration-450 motion-safe:ease-[ease-out] motion-reduce:transition-none"
					>
						<HomeParticipateGuide
							isDeeper={isDeeper}
							firstImageRef={firstGuideImageRef}
							titleRef={guideTitleRef}
						/>
						<HomeNotice />
						{!isDeeper && <HomeDepromeetBanner />}
					</div>
					{showCta && (
						<HomeCta
							member={member}
							onRetry={isMemberError && !isFetching ? () => refetch() : undefined}
							isBeforeEvent={isBeforeEvent}
							showGuideShortcut={showGuideShortcut}
							onGuideScroll={handleGuideScroll}
						/>
					)}
				</AppLayoutContent>
			</div>
		</>
	);
}
