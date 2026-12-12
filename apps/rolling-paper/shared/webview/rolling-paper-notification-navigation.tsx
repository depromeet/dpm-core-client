'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast } from '@depromeet/dpm-system';
import { isCancelledError, useQueryClient } from '@tanstack/react-query';
import { getNotificationDestination } from '@dpm-core/webview';

import { isSessionError } from '@/shared/api';
import { rollingPaperQueries } from '@/shared/api/rolling-paper';

import { useBridgeStatus, useBridgeStore } from './bridge-provider';
import { notifyRollingPaperNavigationReady } from './notify-screen-ready';

export function RollingPaperNotificationNavigation() {
	const notificationVisit = useRef(0);
	const latestIdentifier = useRef<string | undefined>(undefined);

	const router = useRouter();
	const pathname = usePathname();
	const queryClient = useQueryClient();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const pendingNavigation = useBridgeStore((bridge) => bridge.pendingRollingPaperNavigation);
	const completeNavigation = useBridgeStore((bridge) => bridge.completeRollingPaperNavigation);
	const pendingNotification = useBridgeStore((bridge) => bridge.pendingFocusedNotification);
	const completeFocusedNotification = useBridgeStore(
		(bridge) => bridge.completeFocusedNotification,
	);

	const canNavigate =
		isWebViewBridgeAvailable && isNativeMethodAvailable('completeRollingPaperNavigation');
	const canReceiveFocusedNotifications =
		isWebViewBridgeAvailable && isNativeMethodAvailable('completeFocusedNotification');

	useEffect(() => {
		if (canNavigate) {
			notifyRollingPaperNavigationReady(canReceiveFocusedNotifications);
		}
	}, [canNavigate, canReceiveFocusedNotifications]);

	useEffect(() => {
		const focusedNotification = canReceiveFocusedNotifications ? pendingNotification : null;
		const identifier = focusedNotification?.identifier ?? pendingNavigation?.identifier;
		if (!canNavigate || !identifier) {
			return;
		}

		latestIdentifier.current = identifier;
		const destination = focusedNotification
			? getNotificationDestination(focusedNotification.data)
			: undefined;
		const rollingPaperId = focusedNotification
			? destination?.kind === 'stack'
				? destination.params.rollingPaperId
				: undefined
			: pendingNavigation?.rollingPaperId;
		let isCancelled = false;

		async function navigateFromNotification(notificationId: string) {
			if (destination?.kind === 'rollingPaperHome') {
				const didConsume = await completeFocusedNotification(notificationId, 'handled');
				if (didConsume && latestIdentifier.current === notificationId) {
					router.push(destination.href);
				}
				return;
			}

			if (rollingPaperId === undefined) {
				if (focusedNotification) {
					await completeFocusedNotification(notificationId, destination ? 'forward' : 'handled');
				}
				return;
			}

			for (;;) {
				try {
					await queryClient.fetchQuery({ ...rollingPaperQueries.received, staleTime: 0 });
					break;
				} catch (error) {
					if (isCancelled) {
						return;
					}
					if (focusedNotification && isSessionError(error)) {
						await completeFocusedNotification(notificationId, 'sessionExpired');
						return;
					}
					// 읽음 처리로 받은함 조회가 취소되면 최신 목록을 다시 기다림
					if (!isCancelledError(error)) {
						break;
					}
				}
			}

			if (isCancelled) {
				return;
			}

			const didConsume = focusedNotification
				? await completeFocusedNotification(notificationId, 'handled')
				: await completeNavigation(notificationId);
			if (!didConsume || latestIdentifier.current !== notificationId) {
				return;
			}

			notificationVisit.current = Math.max(Date.now(), notificationVisit.current + 1);
			const params = new URLSearchParams({
				rollingPaperId: String(rollingPaperId),
				notificationVisit: String(notificationVisit.current),
			});
			const href = `/me?${params}`;
			if (pathname === '/me') {
				router.replace(href);
				return;
			}
			router.push(href);
		}

		navigateFromNotification(identifier).catch((error) => {
			toast.error('롤링페이퍼로 이동하지 못했어요.');
			console.error('롤링페이퍼 알림을 열지 못했어요.', error);
		});

		return () => {
			isCancelled = true;
		};
	}, [
		canNavigate,
		canReceiveFocusedNotifications,
		completeFocusedNotification,
		completeNavigation,
		pathname,
		pendingNavigation,
		pendingNotification,
		queryClient,
		router,
	]);

	return null;
}
