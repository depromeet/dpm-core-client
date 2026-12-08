import { useIsFocused } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { webviewWarmupKey } from '@dpm-core/webview';

import { RollingPaperWebView } from '@/components/rolling-paper-webview';
import { getRollingPaperUrl } from '@/lib/rolling-paper-session';
import { getVisibleWebViewWarmupId, useWebViewWarmup } from '@/lib/webview-warmup';

export default function RollingPaperScreen() {
	const { rollingPaperId, notificationId, warmupId } = useLocalSearchParams<{
		rollingPaperId?: string;
		notificationId?: string;
		warmupId?: string;
	}>();
	const isFocused = useIsFocused();
	const warmup = useWebViewWarmup();
	const baseUrl = getRollingPaperUrl();

	const isWarmupRoute = !rollingPaperId && !notificationId && warmupId !== undefined;
	const isHosted =
		isWarmupRoute &&
		getVisibleWebViewWarmupId(warmup, webviewWarmupKey.rollingPaper, {
			warmupId,
			rollingPaperId,
			notificationId,
		}) !== undefined;
	if (!baseUrl || (isWarmupRoute && !isFocused) || isHosted) {
		return null;
	}

	if (typeof rollingPaperId !== 'string') {
		return <RollingPaperWebView url={baseUrl} isActive={isFocused} />;
	}

	const inboxUrl = new URL('/me', baseUrl);
	inboxUrl.searchParams.set('rollingPaperId', rollingPaperId);
	return <RollingPaperWebView key={notificationId} url={inboxUrl} isActive={isFocused} />;
}
