import { useIsFocused } from '@react-navigation/native';
import { useLocalSearchParams } from 'expo-router';
import { webviewWarmupKey } from '@dpm-core/webview';

import { RollingPaperWebView } from '@/components/rolling-paper-webview';
import { getRollingPaperInboxUrl, getRollingPaperUrl } from '@/lib/rolling-paper-session';
import { getVisibleWebViewWarmupId, useWebViewWarmup } from '@/lib/webview-warmup';

export default function RollingPaperScreen() {
	const { rollingPaperId, notificationId, warmupId, destination } = useLocalSearchParams<{
		rollingPaperId?: string;
		notificationId?: string;
		warmupId?: string;
		destination?: string;
	}>();
	const isFocused = useIsFocused();
	const warmup = useWebViewWarmup();
	const baseUrl = getRollingPaperUrl();

	const isInboxEntry = destination === 'inbox' && !rollingPaperId && !notificationId;
	const isWarmupRoute = !rollingPaperId && !notificationId && warmupId !== undefined;
	const isHosted =
		isWarmupRoute &&
		getVisibleWebViewWarmupId(warmup, webviewWarmupKey.rollingPaper, {
			warmupId,
			rollingPaperId,
			notificationId,
			destination,
		}) !== undefined;
	if (!baseUrl || (isWarmupRoute && !isFocused) || isHosted) {
		return null;
	}

	if (isInboxEntry) {
		return <RollingPaperWebView url={getRollingPaperInboxUrl(baseUrl)} isActive={isFocused} />;
	}

	if (typeof rollingPaperId !== 'string') {
		return <RollingPaperWebView url={baseUrl} isActive={isFocused} />;
	}

	const inboxUrl = new URL('/me', baseUrl);
	inboxUrl.searchParams.set('rollingPaperId', rollingPaperId);
	return <RollingPaperWebView key={notificationId} url={inboxUrl} isActive={isFocused} />;
}
