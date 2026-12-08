'use client';

import Image from 'next/image';
import { useState } from 'react';
import Cookies from 'js-cookie';
import { COOKIE_KEYS } from '@dpm-core/api';
import { toast } from '@dpm-core/shared';

import mailbox from '@/assets/images/mailbox.webp';
import { useOpenExternalUrl } from '@/hooks/use-open-external-url';
import { useAppConfig } from '@/providers/app-config-provider';
import { useBridgeLoose, useBridgeStatus, useBridgeStore } from '@/providers/bridge-provider';

const ROLLING_PAPER_URL =
	process.env.NEXT_PUBLIC_ROLLING_PAPER_URL ||
	(process.env.NODE_ENV === 'development' ? 'https://local-core.depromeet.com:3011' : '');
const OPEN_ERROR_MESSAGE = '링크를 열지 못했어요. 잠시 후 다시 시도해 주세요.';

export const HomeRollingPaperBanner = () => {
	const [isOpening, setIsOpening] = useState(false);

	const { isApp } = useAppConfig();
	const { openExternalUrl } = useOpenExternalUrl();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const openStack = useBridgeStore((state) => state.openStack);
	const { loose } = useBridgeLoose();

	const handleOpen = async () => {
		if (!isApp) {
			if (!ROLLING_PAPER_URL) {
				toast.error(OPEN_ERROR_MESSAGE);
				return;
			}

			await openExternalUrl(ROLLING_PAPER_URL);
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

	return (
		<div className="px-4 pb-4">
			<button
				type="button"
				className="relative flex min-h-17 w-full items-center overflow-hidden rounded-lg bg-[linear-gradient(-79.4deg,#e7b0bb_1.77%,#7f8dd5_14.99%,#151c45_45.98%)] px-5 py-2 text-left text-label-inverse hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151c45] active:brightness-90 disabled:cursor-wait"
				disabled={isOpening}
				onClick={handleOpen}
			>
				<span className="relative z-10 flex flex-col gap-0.5">
					<span className="text-caption1 font-medium opacity-60">새로운 이벤트!</span>
					<span className="text-body1 font-semibold">크리스마스 롤링페이퍼</span>
				</span>
				<Image
					src={mailbox}
					alt=""
					unoptimized
					className="pointer-events-none absolute right-5 bottom-0 h-auto w-16"
				/>
			</button>
		</div>
	);
};
