import { initializeKakaoSDK } from '@react-native-kakao/core';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { SplashScreen, Stack } from 'expo-router';
import { webviewWarmupKey } from '@dpm-core/webview';

import { RollingPaperWebView } from '@/components/rolling-paper-webview';
import { WebViewWarmupHost } from '@/components/webview-warmup-host';
import { Providers } from '@/providers';

const warmupScreens = {
	[webviewWarmupKey.rollingPaper]: RollingPaperWebView,
	[webviewWarmupKey.rollingPaperInbox]: RollingPaperWebView,
};

const kakaoNativeAppKey = Constants.expoConfig?.extra?.kakaoNativeAppKey as string | undefined;

if (kakaoNativeAppKey) {
	initializeKakaoSDK(kakaoNativeAppKey);
}

// 앱이 포그라운드일 때 수신된 알림 표시 방식 설정
Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldPlaySound: true,
		shouldSetBadge: true,
		shouldShowBanner: true,
		shouldShowList: true,
	}),
});

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
	return (
		<Providers>
			<WebViewWarmupHost screens={warmupScreens}>
				<Stack screenOptions={{ headerShown: false }}>
					<Stack.Screen name="index" />
					<Stack.Screen name="rolling-paper" />
				</Stack>
			</WebViewWarmupHost>
		</Providers>
	);
}
