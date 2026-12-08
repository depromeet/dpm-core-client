import { bridge, createWebView } from '@webview-bridge/react-native';
import { router } from 'expo-router';
import { Linking } from 'react-native';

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

export function createRollingPaperWebView() {
	const sessionAtMount = getRollingPaperSession();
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
			if (!isCurrentRollingPaperSession(sessionAtMount)) {
				releaseFocusedNotification(receiveNotification, true);
				return false;
			}
			if (outcome === 'sessionExpired') {
				readiness = undefined;
			}
			return completeFocusedNotification(receiveNotification, identifier, outcome !== 'handled');
		},
		async getRollingPaperSession() {
			return getRollingPaperSession();
		},
		async closeRollingPaper() {
			if (router.canGoBack()) {
				router.back();
				return;
			}
			router.replace('/');
		},
		openExternalUrl(url: string) {
			return Linking.openURL(url);
		},
	});

	function receiveNotification(pendingFocusedNotification: NotificationTap | null) {
		if (!pendingFocusedNotification) {
			rollingPaperBridge.setState({ pendingFocusedNotification: null });
			return true;
		}
		if (readiness !== 'notification' || !isCurrentRollingPaperSession(sessionAtMount)) {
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
			if (!readiness || !isCurrentRollingPaperSession(sessionAtMount)) {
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

	return {
		WebView: createWebView({ bridge: rollingPaperBridge }).WebView,
		registerNavigation,
		resetNavigation,
		markNavigationReady,
	};
}
