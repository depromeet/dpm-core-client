import { useEffect, useState } from 'react';
import { bridge, createWebView } from '@webview-bridge/react-native';
import Constants from 'expo-constants';
import { router, useLocalSearchParams } from 'expo-router';
import { Linking, Platform, StyleSheet, View } from 'react-native';

import { RollingPaperLoading } from '@/components/rolling-paper-loading';
import { getRollingPaperSession, getRollingPaperUrl } from '@/lib/rolling-paper-session';

const rollingPaperBridge = bridge({
	async getRollingPaperSession() {
		return getRollingPaperSession();
	},
	async closeRollingPaper() {
		if (router.canGoBack()) {
			router.back();
			return;
		}

		router.replace('/');
		return;
	},
	openExternalUrl(url: string) {
		return Linking.openURL(url);
	},
});

const { WebView } = createWebView({ bridge: rollingPaperBridge });
const screenReadyMessage = JSON.stringify({ type: 'rollingPaperScreenReady' });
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
	useEffect(() => {
		if (!isLoading) {
			return;
		}
		const timeout = setTimeout(() => setIsLoading(false), 15_000);
		return () => clearTimeout(timeout);
	}, [isLoading]);

	const version = Constants.expoConfig?.version ?? '1.0.0';
	const platform = Platform.OS === 'ios' ? 'iOS' : 'Android';

	return (
		<View style={styles.container}>
			<WebView
				style={styles.webview}
				source={{ uri: url.href }}
				allowsInlineMediaPlayback
				mediaPlaybackRequiresUserAction={Platform.OS !== 'ios'}
				originWhitelist={[url.origin]}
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
				onMessage={({ nativeEvent }) => {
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
