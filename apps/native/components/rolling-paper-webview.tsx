import { useEffect, useMemo, useRef, useState } from 'react';
import Constants from 'expo-constants';
import { Platform, StyleSheet, View } from 'react-native';
import type { WebView as NativeWebView } from 'react-native-webview';

import { createRollingPaperWebView } from '@/bridge/rolling-paper-bridge';

import { RollingPaperLoading } from './rolling-paper-loading';

const screenReadyMessage = JSON.stringify({ type: 'rollingPaperScreenReady' });
const navigationReadyMessage = JSON.stringify({ type: 'rollingPaperNavigationReady' });
const notificationReadyMessage = JSON.stringify({ type: 'rollingPaperNotificationReady' });
// 화면 활성화가 웹의 이벤트 구독보다 먼저 발생해도 상태를 읽을 수 있게 함
const signalActivation = `
	document.documentElement.dataset.rollingPaperOpened = 'true';
	window.dispatchEvent(new Event('rolling-paper:opened'));
	true;
`;

interface RollingPaperWebViewProps {
	url: URL;
	isActive: boolean;
	onWarmupFailure?: () => void;
	onLoadingComplete?: () => void;
}

export function RollingPaperWebView({
	url,
	isActive,
	onWarmupFailure,
	onLoadingComplete,
}: RollingPaperWebViewProps) {
	const [isLoading, setIsLoading] = useState(true);
	const [{ WebView, activate, registerNavigation, resetNavigation, markNavigationReady }] =
		useState(() => createRollingPaperWebView(onWarmupFailure));

	const webViewRef = useRef<NativeWebView>(null);
	const hasLoadedInitialPage = useRef(false);
	const source = useMemo(() => ({ uri: url.href }), [url.href]);

	const version = Constants.expoConfig?.version ?? '1.0.0';
	const platform = Platform.OS === 'ios' ? 'iOS' : 'Android';
	// Vercel 툴바 요청을 Safari로 넘기기 전에 이동 콜백에서 차단함
	const navigationOrigins = [url.origin, 'https://vercel.live'];
	const isWarmup = onWarmupFailure !== undefined;
	const warmupUserAgent = isWarmup ? ' DPMRollingPaperWarmup' : '';
	const hideWebView = !isActive || isLoading;

	function handleLoadError() {
		if (onWarmupFailure && isLoading) {
			onWarmupFailure();
			return;
		}
		setIsLoading(false);
	}

	useEffect(() => {
		if (!isActive) {
			return;
		}

		activate();
		if (isWarmup) {
			webViewRef.current?.injectJavaScript(signalActivation);
		}
		return registerNavigation();
	}, [activate, isActive, isWarmup, registerNavigation]);

	useEffect(() => {
		if (!isActive || !isLoading) {
			return;
		}
		const timeout = setTimeout(() => setIsLoading(false), 15_000);
		return () => clearTimeout(timeout);
	}, [isActive, isLoading]);

	useEffect(() => {
		if (isActive && !isLoading) {
			onLoadingComplete?.();
		}
	}, [isActive, isLoading, onLoadingComplete]);

	return (
		<View style={styles.container}>
			<WebView
				ref={webViewRef}
				style={styles.webview}
				source={source}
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
				applicationNameForUserAgent={`DPMApp/${version} (${platform}) DPMRollingPaperWebView${warmupUserAgent}`}
				accessibilityElementsHidden={hideWebView}
				importantForAccessibility={hideWebView ? 'no-hide-descendants' : 'auto'}
				onLoadStart={({ nativeEvent }) => {
					// Android의 같은 문서 내 URL 변경에도 로드 시작 이벤트가 들어옴
					if (nativeEvent.loading) {
						resetNavigation();
					}
				}}
				onLoadEnd={({ nativeEvent }) => {
					if (!hasLoadedInitialPage.current) {
						hasLoadedInitialPage.current = true;
						if (onWarmupFailure && nativeEvent.url !== source.uri) {
							onWarmupFailure();
							return;
						}
					}
					if (isActive && onWarmupFailure) {
						activate();
						webViewRef.current?.injectJavaScript(signalActivation);
					}
				}}
				onMessage={({ nativeEvent }) => {
					if (!isActive) {
						return;
					}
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
				onError={handleLoadError}
				onHttpError={({ nativeEvent }) => {
					if (nativeEvent.url === url.href) {
						handleLoadError();
					}
				}}
				onContentProcessDidTerminate={onWarmupFailure}
				onRenderProcessGone={onWarmupFailure}
				webviewDebuggingEnabled={__DEV__}
			/>
			{isActive && isLoading && !onLoadingComplete ? <RollingPaperLoading /> : null}
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#02071c' },
	webview: { flex: 1 },
});
