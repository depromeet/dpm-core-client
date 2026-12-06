import { bridge, createWebView } from '@webview-bridge/react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Linking, Platform, StyleSheet } from 'react-native';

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

export default function RollingPaperScreen() {
	const url = getRollingPaperUrl();

	if (!url) {
		return null;
	}

	const version = Constants.expoConfig?.version ?? '1.0.0';
	const platform = Platform.OS === 'ios' ? 'iOS' : 'Android';

	return (
		<WebView
			style={styles.webview}
			source={{ uri: url.href }}
			originWhitelist={[url.origin]}
			onShouldStartLoadWithRequest={({ url: destination }) => {
				try {
					return new URL(destination).origin === url.origin;
				} catch {
					return false;
				}
			}}
			applicationNameForUserAgent={`DPMApp/${version} (${platform}) DPMRollingPaperWebView`}
			webviewDebuggingEnabled={__DEV__}
		/>
	);
}

const styles = StyleSheet.create({ webview: { flex: 1 } });
