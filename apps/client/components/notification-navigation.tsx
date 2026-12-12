'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import {
	type ApiResponse,
	auth,
	COOKIE_KEYS,
	getAuthEpoch,
	type Member,
	subscribeToAuthCookieChanges,
} from '@dpm-core/api';
import { getNotificationDestination } from '@dpm-core/webview';

import { useAppConfig } from '@/providers/app-config-provider';
import { memberAuthQueryKey } from '@/providers/auth-provider';
import { useBridgeStatus, useBridgeStore } from '@/providers/bridge-provider';

async function getStackSession() {
	const refreshToken = Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);
	if (!refreshToken) {
		return null;
	}

	const accessToken = Cookies.get(COOKIE_KEYS.ACCESS_TOKEN);
	if (accessToken) {
		return { accessToken, refreshToken };
	}

	const session = await auth.reissue();
	return { accessToken: session.token, refreshToken: session.refreshToken };
}

function waitForRecoveredSession(signal: AbortSignal, authEpoch: number) {
	return new Promise<{ accessToken: string; refreshToken: string } | null>((resolve) => {
		function completeWhenSessionChanges() {
			const canUseSession = !signal.aborted && authEpoch === getAuthEpoch();
			const accessToken = Cookies.get(COOKIE_KEYS.ACCESS_TOKEN);
			const refreshToken = Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);
			const session = accessToken && refreshToken ? { accessToken, refreshToken } : null;
			if (canUseSession && !session) {
				return;
			}

			unsubscribe();
			signal.removeEventListener('abort', completeWhenSessionChanges);
			resolve(canUseSession ? session : null);
		}

		const unsubscribe = subscribeToAuthCookieChanges(completeWhenSessionChanges);
		signal.addEventListener('abort', completeWhenSessionChanges);
		completeWhenSessionChanges();
	});
}

export function NotificationNavigation() {
	const router = useRouter();
	const { isApp } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const pendingNotification = useBridgeStore((bridge) => bridge.pendingNotification);
	const completeNotification = useBridgeStore((bridge) => bridge.completeNotification);
	const openStack = useBridgeStore((bridge) => bridge.openStack);

	const queryClient = useQueryClient();
	const subscribeToAuth = useCallback(
		(onStoreChange: () => void) => queryClient.getQueryCache().subscribe(onStoreChange),
		[queryClient],
	);
	const isAuthenticated = useSyncExternalStore(
		subscribeToAuth,
		() => {
			const query = queryClient.getQueryState<ApiResponse<Member>>(memberAuthQueryKey);
			return query?.status === 'success' && Boolean(query.data?.data);
		},
		() => false,
	);

	const canHandleNotification =
		isApp && isWebViewBridgeAvailable && isNativeMethodAvailable('completeNotification');

	useEffect(() => {
		if (!canHandleNotification || !pendingNotification) {
			return;
		}

		const { identifier, data } = pendingNotification;
		const destination = getNotificationDestination(data);
		const controller = new AbortController();
		const { signal } = controller;

		async function navigateFromNotification() {
			if (!destination) {
				await completeNotification(identifier);
				return;
			}

			if (destination.kind === 'web') {
				const didConsume = await completeNotification(identifier, { showCore: true });
				if (didConsume) {
					router.push(destination.href);
				}
				return;
			}

			if (!isAuthenticated || !isNativeMethodAvailable('openStack')) {
				return;
			}

			const authEpoch = getAuthEpoch();
			const session = await getStackSession().catch((error) => {
				console.error('알림을 열기 위한 세션을 받아오지 못했어요.', error);
				return waitForRecoveredSession(signal, authEpoch);
			});
			if (signal.aborted || authEpoch !== getAuthEpoch() || !session) {
				return;
			}

			if (destination.kind === 'rollingPaperHome') {
				const didConsume = await completeNotification(identifier);
				if (didConsume && authEpoch === getAuthEpoch()) {
					await openStack({ stack: 'rollingPaper', session });
				}
				return;
			}

			await openStack({
				stack: destination.stack,
				params: destination.params,
				notificationId: identifier,
				session,
			});
		}

		navigateFromNotification().catch((error) => {
			console.error('알림 목적지를 열지 못했어요.', error);
		});

		return () => controller.abort();
	}, [
		canHandleNotification,
		completeNotification,
		isAuthenticated,
		isNativeMethodAvailable,
		openStack,
		pendingNotification,
		router,
	]);

	return null;
}
