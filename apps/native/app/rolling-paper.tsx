import { useEffect, useState } from 'react';
import Constants from 'expo-constants';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { createRollingPaperWebView } from '@/bridge/rolling-paper-bridge';
import { RollingPaperLoading } from '@/components/rolling-paper-loading';
import { getRollingPaperUrl } from '@/lib/rolling-paper-session';

const screenReadyMessage = JSON.stringify({ type: 'rollingPaperScreenReady' });
const navigationReadyMessage = JSON.stringify({ type: 'rollingPaperNavigationReady' });
const notificationReadyMessage = JSON.stringify({ type: 'rollingPaperNotificationReady' });

interface RollingPaperWebViewProps {
	url: URL;
}

export default function RollingPaperScreen() {
	const { rollingPaperId, notificationId } = useLocalSearchParams<{
		rollingPaperId?: string;
		notificationId?: string;
	}>();
	const baseUrl = getRollingPaperUrl();

	if (!baseUrl) {
		return null;
	}

	if (typeof rollingPaperId !== 'string') {
		return <RollingPaperWebView url={baseUrl} />;
	}

	const inboxUrl = new URL('/me', baseUrl);
	inboxUrl.searchParams.set('rollingPaperId', rollingPaperId);
	return <RollingPaperWebView key={notificationId} url={inboxUrl} />;
}

function RollingPaperWebView({ url }: RollingPaperWebViewProps) {
	const [isLoading, setIsLoading] = useState(true);
	const [{ WebView, registerNavigation, resetNavigation, markNavigationReady }] =
		useState(createRollingPaperWebView);

	useFocusEffect(registerNavigation);

	useEffect(() => {
		if (!isLoading) {
			return;
		}
		const timeout = setTimeout(() => setIsLoading(false), 15_000);
		return () => clearTimeout(timeout);
	}, [isLoading]);

	const version = Constants.expoConfig?.version ?? '1.0.0';
	const platform = Platform.OS === 'ios' ? 'iOS' : 'Android';
	// Vercel 툴바 요청을 Safari로 넘기기 전에 이동 콜백에서 차단함
	const navigationOrigins = [url.origin, 'https://vercel.live'];

	return (
		<View style={styles.container}>
			<WebView
				style={styles.webview}
				source={{ uri: url.href }}
				allowsInlineMediaPlayback
				mediaPlaybackRequiresUserAction={Platform.OS !== 'ios'}
				originWhitelist={navigationOrigins}
				onShouldStartLoadWithRequest={({ url: destination }) => {
					try {
						return new URL(destination).origin === url.origin;
					} catch {
						return false;
					}
				}}
				applicationNameForUserAgent={`DPMApp/${version} (${platform}) DPMRollingPaperWebView`}
				accessibilityElementsHidden={isLoading}
				importantForAccessibility={isLoading ? 'no-hide-descendants' : 'auto'}
				onLoadStart={({ nativeEvent }) => {
					// Android의 같은 문서 내 URL 변경에도 로드 시작 이벤트가 들어옴
					if (!nativeEvent.loading) {
						return;
					}
					resetNavigation();
				}}
				onMessage={({ nativeEvent }) => {
					if (nativeEvent.data === notificationReadyMessage) {
						markNavigationReady(true);
					}
					if (nativeEvent.data === navigationReadyMessage) {
						markNavigationReady(false);
					}
					if (nativeEvent.data === screenReadyMessage) {
						setIsLoading(false);
					}
				}}
				onError={() => setIsLoading(false)}
				onHttpError={({ nativeEvent }) => {
					if (nativeEvent.url === url.href) {
						setIsLoading(false);
					}
				}}
				webviewDebuggingEnabled={__DEV__}
			/>
			{isLoading ? <RollingPaperLoading /> : null}
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#02071c' },
	webview: { flex: 1 },
});
