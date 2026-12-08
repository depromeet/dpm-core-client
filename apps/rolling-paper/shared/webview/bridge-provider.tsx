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
	openExternalUrl: (url: string) => Promise<void>;
	getRollingPaperSession: () => Promise<{ accessToken: string; refreshToken: string } | null>;
	closeRollingPaper: () => Promise<void>;
}>;

export const { BridgeProvider, useBridgeStore, useBridgeStatus } =
	createLinkBridgeProvider<AppBridge>({
		throwOnError: true,
		// 네이티브에서 사용자 입력을 기다리는 동안 웹의 기본 2초 제한이 만료되지 않게함
		timeout: 0,
	});
