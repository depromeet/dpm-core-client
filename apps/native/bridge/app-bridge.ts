import { login as kakaoLoginNative } from '@react-native-kakao/user';
import { bridge, type RawJSON } from '@webview-bridge/react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { Linking } from 'react-native';
import type { WebViewWarmupKey } from '@dpm-core/webview';

import { requestPushNotificationPermission } from '../lib/push-notification-permission';
import { navigateToWebViewStack } from '../lib/webview-stacks';
import { prepareWebViewWarmup } from '../lib/webview-warmup';

export type NotificationTap = {
	identifier: string;
	data: Record<string, RawJSON>;
};

type NotificationReceiver = (notification: NotificationTap | null) => boolean;

let focusedReceiver: NotificationReceiver | undefined;
let focusedNotification:
	| { receiver: NotificationReceiver; notification: NotificationTap }
	| undefined;

export function dispatchNotificationTap(notification: NotificationTap) {
	const previousReceiver = focusedNotification?.receiver;
	const receiver = focusedReceiver;

	if (previousReceiver && previousReceiver !== receiver) {
		previousReceiver(null);
	}
	focusedNotification = undefined;

	if (receiver?.(notification)) {
		focusedNotification = { receiver, notification };
		appBridge.setState({ pendingNotification: null });
		return;
	}

	if (previousReceiver === receiver) {
		previousReceiver?.(null);
	}
	appBridge.setState({ pendingNotification: notification });
}

export function registerFocusedNotificationReceiver(receiver: NotificationReceiver) {
	focusedReceiver = receiver;
	return () => {
		if (focusedReceiver === receiver) {
			focusedReceiver = undefined;
		}
		releaseFocusedNotification(receiver);
	};
}

export function releaseFocusedNotification(receiver: NotificationReceiver, showCore = false) {
	if (focusedNotification?.receiver !== receiver) {
		return;
	}

	const { notification } = focusedNotification;
	focusedNotification = undefined;
	receiver(null);
	appBridge.setState({ pendingNotification: notification });
	if (showCore && router.canDismiss()) {
		router.dismissTo('/');
	}
}

export function completeFocusedNotification(
	receiver: NotificationReceiver,
	identifier: string,
	forwardToCore: boolean,
) {
	if (
		focusedNotification?.receiver !== receiver ||
		focusedNotification.notification.identifier !== identifier
	) {
		return false;
	}

	if (forwardToCore) {
		releaseFocusedNotification(receiver, true);
		return true;
	}

	focusedNotification = undefined;
	receiver(null);
	clearLastNotificationResponse(identifier);
	return true;
}

function clearLastNotificationResponse(identifier: string) {
	const latestResponse = Notifications.getLastNotificationResponse();
	if (latestResponse?.notification.request.identifier === identifier) {
		Notifications.clearLastNotificationResponse();
	}
}

function clearNotification(identifier: string) {
	appBridge.setState({ pendingNotification: null });
	clearLastNotificationResponse(identifier);
}

export const appBridge = bridge({
	pendingNotification: null as NotificationTap | null,
	async completeNotification(
		identifier: string,
		options?: { showCore: boolean },
	): Promise<boolean> {
		const pendingNotification = appBridge.getState().pendingNotification;
		if (!pendingNotification || pendingNotification.identifier !== identifier) {
			return false;
		}

		clearNotification(identifier);
		if (options?.showCore === true && router.canDismiss()) {
			router.dismissTo('/');
		}
		return true;
	},
	async openStack(request: Parameters<typeof navigateToWebViewStack>[0]): Promise<boolean> {
		const notificationId = request?.notificationId;
		if (notificationId !== undefined) {
			const pendingNotification = appBridge.getState().pendingNotification;
			if (!pendingNotification || pendingNotification.identifier !== notificationId) {
				return false;
			}
		}

		const didOpen = navigateToWebViewStack(request);
		if (didOpen && notificationId !== undefined) {
			clearNotification(notificationId);
		}
		return didOpen;
	},
	async prewarmWebView(key: WebViewWarmupKey) {
		prepareWebViewWarmup(key);
	},
	async openRollingPaperInbox(
		session: Parameters<typeof navigateToWebViewStack>[0]['session'],
	): Promise<boolean> {
		return navigateToWebViewStack({ stack: 'rollingPaper', destination: 'inbox', session });
	},
	async getTriggerWeb() {
		return '웹에서 네이티브로 접근!';
	},
	openExternalUrl(url: string) {
		return Linking.openURL(url);
	},
	async requestPushPermission() {
		try {
			const token = await requestPushNotificationPermission();
			return { success: true as const, token };
		} catch (error) {
			const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
			return { success: false as const, error: message };
		}
	},
	async kakaoLogin() {
		try {
			console.log('[Bridge.kakaoLogin] kakaoLoginNative() 호출');
			const result = await kakaoLoginNative();
			console.log('[Bridge.kakaoLogin] SDK 응답 전체:', JSON.stringify(result, null, 2));
			return {
				success: true as const,
				accessToken: result.accessToken,
				refreshToken: result.refreshToken,
			};
		} catch (error) {
			const code = (error as { code?: string })?.code;
			if (code === 'Cancelled') {
				return { success: false as const, cancelled: true as const };
			}
			return {
				success: false as const,
				cancelled: false as const,
				error: '카카오 로그인에 실패했습니다.',
			};
		}
	},
});

export type AppBridge = typeof appBridge;
