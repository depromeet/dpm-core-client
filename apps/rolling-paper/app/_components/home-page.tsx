'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { EventResponse, MyInfoResponse } from '@/shared/api/rolling-paper';
import { useMyInfo } from '@/shared/hooks';
import { AppLayoutContent } from '@/shared/layout';
import { cn } from '@/shared/utils';
import { useAppConfig, useAppSessionReady } from '@/shared/webview';
import { useAppWebViewActive } from '@/shared/webview/app-session-bootstrap';
import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import { HomeCta } from './home-cta';
import { HomeHeader } from './home-header';
import { HomeHero } from './home-hero';
import { HomeNotice } from './home-notice';
import styles from './home-page.module.css';
import { HomeParticipateGuide } from './home-participate-guide';

interface HomePageProps {
	mailboxFormat: MailBoxFormat;
	eventStatus: EventResponse['status'];
	eventPeriod: string;
	initialMember: MyInfoResponse | null | undefined;
	isWarmup: boolean;
}

export function HomePage({
	mailboxFormat,
	eventStatus,
	eventPeriod,
	initialMember,
	isWarmup,
}: HomePageProps) {
	const [hasScrolled, setHasScrolled] = useState(false);
	const [isHeaderOverGuide, setIsHeaderOverGuide] = useState(false);

	const headerRef = useRef<HTMLElement>(null);
	const heroRef = useRef<HTMLDivElement>(null);
	const guideRef = useRef<HTMLDivElement>(null);
	const mailboxVideoRef = useRef<HTMLVideoElement>(null);
	const deeperGuideImageRef = useRef<HTMLImageElement>(null);
	const guestGuideImageRef = useRef<HTMLImageElement>(null);

	const { isApp } = useAppConfig();
	const isAppSessionReady = useAppSessionReady();
	const isAppWebViewActive = useAppWebViewActive();
	const isBeforeEvent = eventStatus === 'BEFORE';
	const { data, isGuest } = useMyInfo(isAppSessionReady);
	const myInfo = isGuest ? null : data;
	const member = isAppSessionReady ? myInfo : initialMember;
	const isDeeper = member?.isDeeper === true;
	const firstGuideImageRef = isDeeper ? deeperGuideImageRef : guestGuideImageRef;
	const showCta = isBeforeEvent || member !== undefined;
	const canRenderActiveContent = !isWarmup || isAppWebViewActive;
	const canShowScreen =
		canRenderActiveContent && (isBeforeEvent || (isAppSessionReady && member !== undefined));

	useLayoutEffect(() => {
		const header = headerRef.current;
		const hero = heroRef.current;
		const guide = guideRef.current;

		if (!header || !hero || !guide) {
			return;
		}

		const updateScrollState = () => {
			const isScrolled = window.scrollY > 0;
			if (isScrolled) {
				setHasScrolled(true);
			}

			setIsHeaderOverGuide(
				isScrolled && guide.getBoundingClientRect().top <= header.getBoundingClientRect().bottom,
			);
		};

		const observer = new ResizeObserver(updateScrollState);
		observer.observe(header);
		observer.observe(hero);
		window.addEventListener('scroll', updateScrollState, { passive: true });
		updateScrollState();

		return () => {
			window.removeEventListener('scroll', updateScrollState);
			observer.disconnect();
		};
	}, []);

	useEffect(() => {
		if (!isApp || !canShowScreen) {
			return;
		}

		const mailboxVideo = mailboxVideoRef.current;
		const firstGuideImage = firstGuideImageRef.current;
		if (!mailboxVideo || !firstGuideImage) {
			return;
		}

		const poster = new Image();
		poster.src = mailboxVideo.poster;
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
			<HomeHeader
				ref={headerRef}
				showMyPage={!isBeforeEvent && member?.isDeeper === false}
				isOverGuide={isHeaderOverGuide}
			/>
			<div ref={heroRef} className={cn('flex items-center', styles.hero)}>
				<HomeHero
					mailboxFormat={mailboxFormat}
					eventPeriod={eventPeriod}
					mailboxVideoRef={mailboxVideoRef}
					shouldPlayMailbox={canRenderActiveContent}
				/>
			</div>
			<div ref={guideRef} className="relative z-1 -mt-4" inert={!hasScrolled}>
				<div
					className={cn(
						'bg-rp-background-blush rounded-t-2xl shadow',
						hasScrolled ? styles.reveal : 'invisible',
					)}
				>
					<AppLayoutContent>
						<HomeParticipateGuide isDeeper={isDeeper} firstImageRef={firstGuideImageRef} />
						<HomeNotice />
					</AppLayoutContent>
				</div>
				{hasScrolled && showCta ? (
					<div className="bg-rp-background-blush">
						<HomeCta member={member ?? null} isBeforeEvent={isBeforeEvent} />
					</div>
				) : null}
			</div>
		</>
	);
}
