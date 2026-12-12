import { router } from 'expo-router';
import { webviewWarmupKey } from '@dpm-core/webview';

import {
	getRollingPaperUrl,
	isCurrentRollingPaperSession,
	setRollingPaperSession,
} from './rolling-paper-session';
import { claimWebViewWarmupRoute } from './webview-warmup';

export type RollingPaperNavigation = {
	identifier: string;
	rollingPaperId: number;
};

type RollingPaperStackOptions = {
	session: Parameters<typeof setRollingPaperSession>[0];
} & (
	| { params?: never; notificationId?: never; destination?: 'inbox' }
	| {
			params: { rollingPaperId: number };
			notificationId: string;
			destination?: never;
	  }
);

let activeNavigation: ((navigation: RollingPaperNavigation) => boolean) | undefined;

export function registerRollingPaperNavigation(
	navigate: (navigation: RollingPaperNavigation) => boolean,
) {
	activeNavigation = navigate;
	return () => {
		if (activeNavigation === navigate) {
			activeNavigation = undefined;
		}
	};
}

export function openRollingPaperStack({
	params,
	session,
	notificationId,
	destination,
}: RollingPaperStackOptions) {
	if (!getRollingPaperUrl()) {
		return false;
	}

	const hasSameSession = isCurrentRollingPaperSession(session);
	if (destination === 'inbox') {
		setRollingPaperSession(session);
		activeNavigation = undefined;
		const warmupRoute = claimWebViewWarmupRoute(webviewWarmupKey.rollingPaperInbox);
		router.push(
			warmupRoute ?? { pathname: webviewWarmupKey.rollingPaper, params: { destination } },
		);
		return true;
	}

	const isHome = params === undefined && notificationId === undefined;
	if (isHome) {
		setRollingPaperSession(session);
		if (!hasSameSession) {
			activeNavigation = undefined;
		}
		const warmupRoute = claimWebViewWarmupRoute(webviewWarmupKey.rollingPaper);
		router.navigate(warmupRoute ?? webviewWarmupKey.rollingPaper);
		return true;
	}

	const rollingPaperId = params?.rollingPaperId;
	const isValidPaperId =
		typeof rollingPaperId === 'number' &&
		Number.isSafeInteger(rollingPaperId) &&
		rollingPaperId > 0;
	const hasNotificationId = typeof notificationId === 'string' && notificationId.length > 0;
	if (!isValidPaperId || !hasNotificationId) {
		return false;
	}

	if (hasSameSession && activeNavigation?.({ identifier: notificationId, rollingPaperId })) {
		return true;
	}

	setRollingPaperSession(session);
	activeNavigation = undefined;
	router.navigate({
		pathname: webviewWarmupKey.rollingPaper,
		params: { rollingPaperId, notificationId },
	});
	return true;
}
