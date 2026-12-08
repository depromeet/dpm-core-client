import { router } from 'expo-router';

import { getRollingPaperUrl, setRollingPaperSession } from './rolling-paper-session';

type RollingPaperStackOptions = {
	session: Parameters<typeof setRollingPaperSession>[0];
} & (
	| { params?: never; notificationId?: never }
	| {
			params: { rollingPaperId: number };
			notificationId: string;
	  }
);

export function openRollingPaperStack({
	params,
	session,
	notificationId,
}: RollingPaperStackOptions) {
	if (!getRollingPaperUrl()) {
		return false;
	}

	const isHome = params === undefined && notificationId === undefined;
	if (isHome) {
		setRollingPaperSession(session);
		router.navigate('/rolling-paper');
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

	setRollingPaperSession(session);
	router.navigate({
		pathname: '/rolling-paper',
		params: { rollingPaperId, notificationId },
	});
	return true;
}
