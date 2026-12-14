'use client';

import { createLinkBridgeProvider } from '@webview-bridge/react';
import type { BridgeStore, RawJSON } from '@webview-bridge/web';

type AppBridge = BridgeStore<{
	pendingRollingPaperNavigation: { identifier: string; rollingPaperId: number } | null;
	pendingFocusedNotification: { identifier: string; data: Record<string, RawJSON> } | null;
	completeFocusedNotification: (
		identifier: string,
		outcome: 'handled' | 'forward' | 'sessionExpired',
	) => Promise<boolean>;
	completeRollingPaperNavigation: (identifier: string) => Promise<boolean>;
	shareText: (message: string) => Promise<void>;
	openExternalUrl: (url: string) => Promise<void>;
	getRollingPaperSession: () => Promise<{ accessToken: string; refreshToken: string } | null>;
	closeRollingPaper: () => Promise<void>;
}>;

const bridgeReadyTimeout = 4_000;
const bridgeReadyPollInterval = 100;
const sessionResponseTimeout = 2_500;

const { bridge, BridgeProvider, useBridgeStore, useBridgeStatus } =
	createLinkBridgeProvider<AppBridge>({
		throwOnError: true,
		// 네이티브에서 사용자 입력을 기다리는 동안 웹의 기본 2초 제한이 만료되지 않게함
		timeout: 0,
	});

export { BridgeProvider, useBridgeStore, useBridgeStatus };

export function tryCloseRollingPaper() {
	if (!bridge.isNativeMethodAvailable('closeRollingPaper')) {
		return false;
	}

	bridge.closeRollingPaper();
	return true;
}

export async function requestRollingPaperSession(signal: AbortSignal) {
	const deadline = Date.now() + bridgeReadyTimeout;
	// Android에서 초기 렌더 뒤에 브릿지 메서드가 등록될 수 있어 실제 연결 상태를 기다림
	while (!bridge.isWebViewBridgeAvailable && !signal.aborted) {
		if (Date.now() >= deadline) {
			throw new Error('롤링페이퍼 브릿지가 연결되지 않았어요.');
		}

		await new Promise((resolve) => setTimeout(resolve, bridgeReadyPollInterval));
	}

	if (signal.aborted || !bridge.isNativeMethodAvailable('getRollingPaperSession')) {
		return null;
	}

	try {
		return await getSessionWithTimeout();
	} catch (error) {
		if (signal.aborted) {
			throw error;
		}

		return getSessionWithTimeout();
	}
}

async function getSessionWithTimeout() {
	let timeout: ReturnType<typeof setTimeout> | undefined;

	try {
		return await Promise.race([
			bridge.getRollingPaperSession(),
			new Promise<never>((_, reject) => {
				timeout = setTimeout(
					() => reject(new Error('롤링페이퍼 세션 응답 시간이 초과됐어요.')),
					sessionResponseTimeout,
				);
			}),
		]);
	} finally {
		clearTimeout(timeout);
	}
}
