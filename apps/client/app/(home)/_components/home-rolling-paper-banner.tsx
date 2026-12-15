'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { COOKIE_KEYS } from '@dpm-core/api';
import { toast } from '@dpm-core/shared';
import { webviewWarmupKey } from '@dpm-core/webview';

import { CLARITY_ACTION_ID } from '@/constants/clarity';
import { useOpenExternalUrl } from '@/hooks/use-open-external-url';
import { useAppConfig } from '@/providers/app-config-provider';
import { useBridgeLoose, useBridgeStatus, useBridgeStore } from '@/providers/bridge-provider';
import { useClarity } from '@/providers/client-clarity-adapter';

import { HomeRollingPaperBannerSnowfall } from './home-rolling-paper-banner-snowfall';

const ROLLING_PAPER_URL =
	process.env.NEXT_PUBLIC_ROLLING_PAPER_URL ||
	(process.env.NODE_ENV === 'development' ? 'https://local-core.depromeet.com:3011' : '');
const OPEN_ERROR_MESSAGE = '링크를 열지 못했어요. 잠시 후 다시 시도해 주세요.';

const MINIMUM_APP_VERSION = [1, 2, 6] as const;

function isBelowMinimumAppVersion(version: string | null) {
	if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
		return false;
	}

	const versionParts = version.split('.').map(Number);

	for (const [index, minimumPart] of MINIMUM_APP_VERSION.entries()) {
		const versionPart = versionParts[index];

		if (versionPart !== minimumPart) {
			return versionPart < minimumPart;
		}
	}

	return false;
}

export const HomeRollingPaperBanner = () => {
	const [isOpening, setIsOpening] = useState(false);
	const hasRequestedWarmup = useRef(false);

	const { isApp, appVersion } = useAppConfig();
	const { track } = useClarity();
	const { openExternalUrl } = useOpenExternalUrl();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const openStack = useBridgeStore((state) => state.openStack);
	const prewarmWebView = useBridgeStore((state) => state.prewarmWebView);
	const { loose } = useBridgeLoose();

	const handleOpen = async () => {
		track(CLARITY_ACTION_ID.HOME.RP_BANNER_CLICK);

		if (!isApp) {
			if (!ROLLING_PAPER_URL) {
				toast.error(OPEN_ERROR_MESSAGE);
				return;
			}

			await openExternalUrl(ROLLING_PAPER_URL);
			return;
		}

		if (isBelowMinimumAppVersion(appVersion)) {
			toast.info('디프만 앱을 최신 버전으로 업데이트해 주세요.');
			return;
		}

		if (!isWebViewBridgeAvailable) {
			toast.error(OPEN_ERROR_MESSAGE);
			return;
		}

		const accessToken = Cookies.get(COOKIE_KEYS.ACCESS_TOKEN);
		const refreshToken = Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);
		if (!accessToken || !refreshToken) {
			toast.error('로그인 후 이용해 주세요.');
			return;
		}

		setIsOpening(true);

		try {
			const session = { accessToken, refreshToken };
			if (!isNativeMethodAvailable('openStack')) {
				// openStack을 지원하지 않는 이전 앱의 배너 진입을 유지함
				await loose.openRollingPaper(session);
				return;
			}

			const didOpen = await openStack({ stack: 'rollingPaper', session });
			if (!didOpen) {
				toast.error(OPEN_ERROR_MESSAGE);
			}
		} catch {
			toast.error(OPEN_ERROR_MESSAGE);
		} finally {
			setIsOpening(false);
		}
	};

	useEffect(() => {
		if (
			hasRequestedWarmup.current ||
			!isApp ||
			!isWebViewBridgeAvailable ||
			!isNativeMethodAvailable('prewarmWebView')
		) {
			return;
		}

		hasRequestedWarmup.current = true;
		prewarmWebView(webviewWarmupKey.rollingPaper).catch(() => {
			// 사전 로드에 실패해도 배너 탭으로 열 수 있음
		});
	}, [isApp, isWebViewBridgeAvailable, isNativeMethodAvailable, prewarmWebView]);

	return (
		<div className="px-4 pb-4">
			<button
				type="button"
				className="relative flex min-h-17 w-full items-center overflow-hidden rounded-xl bg-[linear-gradient(180deg,#111630_12%,#1e2a6c_53%,#445298_83%,#757ab0)] px-5 py-2 text-left text-white hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151c45] active:brightness-90 disabled:cursor-wait"
				disabled={isOpening}
				onClick={handleOpen}
			>
				<span className="relative z-10 flex flex-col gap-0.5">
					<span className="text-caption1 font-medium">새로운 이벤트!</span>
					<span className="text-body1 font-semibold">크리스마스 롤링페이퍼</span>
				</span>
				<HomeRollingPaperBannerSnowfall />
				<span
					aria-hidden="true"
					className="pointer-events-none absolute end-[25.85px] top-1/2 h-[42.3px] w-[82.5px] -translate-y-[20.06px]"
				>
					<span className="absolute bottom-[2.97px] left-[2.05px] h-[33.276px] w-[46px] -scale-x-100 rotate-[-7.81deg] rounded-[5px] bg-[url('/letter-pink-flap.svg'),linear-gradient(180deg,#b0c9ff_17.632%,#ea8197_92.281%)] bg-top bg-no-repeat" />
					<span className="absolute top-[2.98px] right-[2.06px] h-[33.276px] w-[46px] -scale-x-100 rotate-[7.84deg] rounded-[5px] bg-[url('/letter-blue-flap.svg'),linear-gradient(180deg,#c15086_17.632%,#b0c9ff_73.517%)] bg-top bg-no-repeat" />
					<Image
						src="/letter-holly.png"
						alt=""
						width={1592}
						height={827}
						unoptimized
						className="absolute top-[13.09px] left-[39.81px] h-auto w-[36.12px] -scale-x-100 rotate-[8.55deg]"
					/>
				</span>
			</button>
		</div>
	);
};
