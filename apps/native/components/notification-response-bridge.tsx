import { useEffect, useRef } from 'react';
import type { RawJSON } from '@webview-bridge/react-native';
import * as Notifications from 'expo-notifications';

import { dispatchNotificationTap } from '@/bridge/app-bridge';

export function NotificationResponseBridge() {
	const handledNotifications = useRef(new Set<string>());

	const lastNotificationResponse = Notifications.useLastNotificationResponse();

	useEffect(() => {
		if (lastNotificationResponse?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
			return;
		}

		const { identifier, content } = lastNotificationResponse.notification.request;
		if (handledNotifications.current.has(identifier)) {
			return;
		}

		handledNotifications.current.add(identifier);
		// Expo가 OS에서 받은 알림 data는 JSON으로 전달됨
		const data = content.data as Record<string, RawJSON>;
		dispatchNotificationTap({ identifier, data });
	}, [lastNotificationResponse]);

	return null;
}
