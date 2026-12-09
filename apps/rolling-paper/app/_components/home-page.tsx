'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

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
	const headerRef = useRef<HTMLElement>(null);
	const heroRef = useRef<HTMLDivElement>(null);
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
		if (!header || !hero) {
			return;
		}

		let headerHeight = 0;
		let heroObserver: IntersectionObserver | undefined;
		const updateHeaderColor = (heroBottom: number) => {
			header.toggleAttribute('data-over-guide', heroBottom <= headerHeight);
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
			<HomeHeader ref={headerRef} showMyPage={!isBeforeEvent && member?.isDeeper === false} />
			<div
				ref={heroRef}
				className={cn('relative isolate bg-(image:--background-image-rp-kv)', styles.hero)}
			>
				<HomeHero
					mailboxFormat={mailboxFormat}
					eventPeriod={eventPeriod}
					mailboxVideoRef={mailboxVideoRef}
					shouldPlayMailbox={canRenderActiveContent}
				/>
				<div className="from-rp-blush-50/0 to-rp-blush-50 pointer-events-none absolute inset-x-0 bottom-0 h-20.75 bg-linear-to-b" />
			</div>
			<div className="bg-rp-blush-50 relative z-10 rounded-t-[20px]">
				<AppLayoutContent>
					<HomeParticipateGuide isDeeper={isDeeper} firstImageRef={firstGuideImageRef} />
					<HomeNotice />
					{showCta ? <HomeCta member={member ?? null} isBeforeEvent={isBeforeEvent} /> : null}
				</AppLayoutContent>
			</div>
		</>
	);
}
