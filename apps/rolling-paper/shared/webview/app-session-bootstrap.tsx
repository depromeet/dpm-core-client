'use client';

import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useQueryClient } from '@tanstack/react-query';

import { rollingPaperQueries } from '@/shared/api/rolling-paper';

import { useAppConfig } from './app-config-provider';
import { useBridgeStatus, useBridgeStore } from './bridge-provider';
import { RollingPaperNotificationNavigation } from './rolling-paper-notification-navigation';

const AppSessionReadyContext = createContext(false);

export function AppSessionBootstrap({ children }: { children: ReactNode }) {
	const hasRequestedSessionFromApp = useRef(false);
	const [hasFinishedAppSessionSetup, setHasFinishedAppSessionSetup] = useState(false);
	const [hasTransferredSession, setHasTransferredSession] = useState(false);

	const { isApp } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const getRollingPaperSession = useBridgeStore((bridge) => bridge.getRollingPaperSession);
	const queryClient = useQueryClient();

	const supportsAppSessionTransfer = isNativeMethodAvailable('getRollingPaperSession');
	// 브릿지는 연결됐지만 세션 전달을 지원하지 않는 앱은 기존 웹 세션으로 내 정보를 조회함
	const isAppSessionReady =
		hasFinishedAppSessionSetup || (isWebViewBridgeAvailable && !supportsAppSessionTransfer);

	useEffect(() => {
		// 일반 웹은 앱에서 받을 세션이 없어 이 Effect를 건너뜀
		if (!isApp) {
			return;
		}
		// 브릿지가 연결되고 세션 전달 메서드가 확인되면 요청함
		if (!isWebViewBridgeAvailable || !supportsAppSessionTransfer) {
			return;
		}
		// Effect가 다시 실행돼도 같은 화면에서 앱에 세션을 중복 요청하지 않도록 함
		if (hasRequestedSessionFromApp.current) {
			return;
		}
		hasRequestedSessionFromApp.current = true;

		async function syncSessionFromApp() {
			try {
				const session = await getRollingPaperSession();
				if (!session) {
					return;
				}

				// 앱에서 받은 토큰을 롤페에서 사용할 HttpOnly 쿠키로 저장함
				const response = await fetch('/api/session/webview', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(session),
				});
				if (response.status !== 204) {
					throw new Error('롤링페이퍼 초기 인증 실패');
				}
				setHasTransferredSession(true);
				// 두 토큰이 모두 기존 쿠키와 같은 경우에만 서버에서 전달한 내 정보 캐시를 재사용함
				if (response.headers.get('X-Rolling-Paper-Session') !== 'unchanged') {
					queryClient.removeQueries({ queryKey: rollingPaperQueries.myInfo.queryKey, exact: true });
				}
			} catch {
				toast.error('로그인 상태를 이어받지 못했어요. 앱에서 롤링페이퍼를 다시 열어 주세요.');
			} finally {
				// 세션이 없거나 전달에 실패해도 내 정보 조회가 계속 대기하지 않도록 함
				setHasFinishedAppSessionSetup(true);
			}
		}

		syncSessionFromApp();
	}, [
		isApp,
		isWebViewBridgeAvailable,
		supportsAppSessionTransfer,
		getRollingPaperSession,
		queryClient,
	]);

	return (
		<AppSessionReadyContext.Provider value={isApp ? isAppSessionReady : true}>
			{hasTransferredSession && <RollingPaperNotificationNavigation />}
			{children}
		</AppSessionReadyContext.Provider>
	);
}

export function useAppSessionReady() {
	return useContext(AppSessionReadyContext);
}
