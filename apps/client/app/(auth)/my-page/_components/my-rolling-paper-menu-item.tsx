'use client';

import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { COOKIE_KEYS } from '@dpm-core/api';
import { ChevronRight, toast } from '@dpm-core/shared';
import { webviewWarmupKey } from '@dpm-core/webview';

import { Pressable } from '@/components/motion';
import { CLARITY_ACTION_ID } from '@/constants/clarity';
import { useAppConfig } from '@/providers/app-config-provider';
import { useBridgeStatus, useBridgeStore } from '@/providers/bridge-provider';
import { useClarity } from '@/providers/client-clarity-adapter';

const OPEN_ERROR_MESSAGE = '롤링페이퍼를 열지 못했어요. 잠시 후 다시 시도해 주세요.';

export function MyRollingPaperMenuItem() {
	const [isOpening, setIsOpening] = useState(false);
	const hasRequestedWarmup = useRef(false);
	const { isApp } = useAppConfig();
	const { track } = useClarity();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const openRollingPaperInbox = useBridgeStore((bridge) => bridge.openRollingPaperInbox);
	const prewarmWebView = useBridgeStore((bridge) => bridge.prewarmWebView);
	const canOpenInbox =
		isApp && isWebViewBridgeAvailable && isNativeMethodAvailable('openRollingPaperInbox');
	const canWarmupInbox = canOpenInbox && isNativeMethodAvailable('prewarmWebView');

	async function handleOpen() {
		track(CLARITY_ACTION_ID.MY_PAGE.RP_MENU_CLICK);

		const accessToken = Cookies.get(COOKIE_KEYS.ACCESS_TOKEN);
		const refreshToken = Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);
		if (!accessToken || !refreshToken) {
			toast.error('로그인 후 이용해 주세요.');
			return;
		}

		setIsOpening(true);
		try {
			const didOpen = await openRollingPaperInbox({ accessToken, refreshToken });
			if (!didOpen) {
				toast.error(OPEN_ERROR_MESSAGE);
			}
		} catch {
			toast.error(OPEN_ERROR_MESSAGE);
		} finally {
			setIsOpening(false);
		}
	}

	useEffect(() => {
		if (!canWarmupInbox || hasRequestedWarmup.current) {
			return;
		}

		hasRequestedWarmup.current = true;
		prewarmWebView(webviewWarmupKey.rollingPaperInbox).catch(() => {
			// 사전 로드에 실패해도 메뉴에서 열 수 있음
		});
	}, [canWarmupInbox, prewarmWebView]);

	if (!canOpenInbox) {
		return null;
	}

	return (
		<Pressable
			type="button"
			variant="text"
			className="flex items-center justify-between p-0 py-3 font-medium"
			disabled={isOpening}
			onClick={handleOpen}
		>
			<span className="text-body2 text-label-subtle">내 롤링페이퍼</span>
			<ChevronRight className="h-6 w-6 text-icon-noraml" />
		</Pressable>
	);
}
