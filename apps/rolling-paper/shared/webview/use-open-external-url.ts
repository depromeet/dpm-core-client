'use client';

import { toast } from '@depromeet/dpm-system';

import { useAppConfig } from './app-config-provider';
import { useBridgeStatus, useBridgeStore } from './bridge-provider';

const errorMessage = '링크를 열지 못했어요. 잠시 후 다시 시도해 주세요.';

export function useOpenExternalUrl() {
	const { isApp } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const nativeOpenExternalUrl = useBridgeStore((bridge) => bridge.openExternalUrl);

	async function openExternalUrl(url: string) {
		if (!isApp) {
			window.open(url, '_blank', 'noopener,noreferrer');
			return;
		}

		const canOpenNatively = isWebViewBridgeAvailable && isNativeMethodAvailable('openExternalUrl');

		if (!canOpenNatively) {
			toast.error(errorMessage);
			return;
		}

		try {
			await nativeOpenExternalUrl(url);
		} catch {
			toast.error(errorMessage);
		}
	}

	return { openExternalUrl };
}
