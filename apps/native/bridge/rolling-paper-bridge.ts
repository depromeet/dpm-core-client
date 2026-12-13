import { bridge, createWebView } from '@webview-bridge/react-native';
import { router } from 'expo-router';
import { Linking, Share } from 'react-native';

import { getRollingPaperSession, isCurrentRollingPaperSession } from '@/lib/rolling-paper-session';
import {
	registerRollingPaperNavigation,
	type RollingPaperNavigation,
} from '@/lib/rolling-paper-stack';

import {
	completeFocusedNotification,
	type NotificationTap,
	registerFocusedNotificationReceiver,
	releaseFocusedNotification,
} from './app-bridge';

export function createRollingPaperWebView(onSessionRequestedBeforeActivation?: () => void) {
	let isActivated = !onSessionRequestedBeforeActivation;
	let sessionForDocument = isActivated ? getRollingPaperSession() : null;
	let readiness: 'navigation' | 'notification' | undefined;

	const rollingPaperBridge = bridge({
		pendingRollingPaperNavigation: null as RollingPaperNavigation | null,
		pendingFocusedNotification: null as NotificationTap | null,
		async completeRollingPaperNavigation(identifier: string) {
			if (rollingPaperBridge.getState().pendingRollingPaperNavigation?.identifier !== identifier) {
				return false;
			}
			rollingPaperBridge.setState({ pendingRollingPaperNavigation: null });
			return true;
		},
		async completeFocusedNotification(
			identifier: string,
			outcome: 'handled' | 'forward' | 'sessionExpired',
		): Promise<boolean> {
			const pending = rollingPaperBridge.getState().pendingFocusedNotification;
			if (pending?.identifier !== identifier) {
				return false;
			}
			if (!isCurrentRollingPaperSession(sessionForDocument)) {
				releaseFocusedNotification(receiveNotification, true);
				return false;
			}
			if (outcome === 'sessionExpired') {
				readiness = undefined;
			}
			return completeFocusedNotification(receiveNotification, identifier, outcome !== 'handled');
		},
		async getRollingPaperSession() {
			if (!isActivated) {
				// 구버전 웹이 사전 로드 중 인증을 시도하면 일반 진입으로 되돌림
				onSessionRequestedBeforeActivation?.();
				return null;
			}

			sessionForDocument = getRollingPaperSession();
			return sessionForDocument;
		},
		async closeRollingPaper() {
			if (!isActivated) {
				return;
			}
			if (router.canGoBack()) {
				router.back();
				return;
			}
			router.replace('/');
		},
		async shareText(message: string) {
			if (isActivated) {
				await Share.share({ message });
			}
		},
		async openExternalUrl(url: string) {
			if (isActivated) {
				await Linking.openURL(url);
			}
		},
	});

	function receiveNotification(pendingFocusedNotification: NotificationTap | null) {
		if (!pendingFocusedNotification) {
			rollingPaperBridge.setState({ pendingFocusedNotification: null });
			return true;
		}
		if (readiness !== 'notification' || !isCurrentRollingPaperSession(sessionForDocument)) {
			return false;
		}
		rollingPaperBridge.setState({
			pendingFocusedNotification,
			pendingRollingPaperNavigation: null,
		});
		return true;
	}

	function registerNavigation() {
		const unregisterNotifications = registerFocusedNotificationReceiver(receiveNotification);
		const unregisterNavigation = registerRollingPaperNavigation((pendingRollingPaperNavigation) => {
			if (!readiness || !isCurrentRollingPaperSession(sessionForDocument)) {
				return false;
			}
			rollingPaperBridge.setState({ pendingRollingPaperNavigation });
			return true;
		});
		return () => {
			unregisterNotifications();
			unregisterNavigation();
			rollingPaperBridge.setState({ pendingRollingPaperNavigation: null });
		};
	}

	function resetNavigation() {
		readiness = undefined;
		releaseFocusedNotification(receiveNotification, true);
		rollingPaperBridge.setState({ pendingRollingPaperNavigation: null });
	}

	function markNavigationReady(supportsFocusedNotifications: boolean) {
		if (supportsFocusedNotifications || readiness === undefined) {
			readiness = supportsFocusedNotifications ? 'notification' : 'navigation';
		}
	}

	function activate() {
		isActivated = true;
	}

	return {
		activate,
		WebView: createWebView({ bridge: rollingPaperBridge }).WebView,
		registerNavigation,
		resetNavigation,
		markNavigationReady,
	};
}
