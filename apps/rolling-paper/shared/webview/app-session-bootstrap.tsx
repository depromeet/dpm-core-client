'use client';

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useQueryClient } from '@tanstack/react-query';

import { rollingPaperQueries } from '@/shared/api/rolling-paper';

import { useAppConfig } from './app-config-provider';
import { requestRollingPaperSession } from './bridge-provider';
import { isRollingPaperWarmupUserAgent } from './browser';
import { RollingPaperNotificationNavigation } from './rolling-paper-notification-navigation';

const AppSessionReadyContext = createContext(false);
const AppWebViewActiveContext = createContext(false);

function waitForRollingPaperActivation(signal: AbortSignal) {
	const hasOpened = document.documentElement.dataset.rollingPaperOpened === 'true';
	if (!isRollingPaperWarmupUserAgent(navigator.userAgent) || hasOpened || signal.aborted) {
		return;
	}

	return new Promise<void>((resolve) => {
		function finish() {
			window.removeEventListener('rolling-paper:opened', finish);
			signal.removeEventListener('abort', finish);
			resolve();
		}

		window.addEventListener('rolling-paper:opened', finish);
		signal.addEventListener('abort', finish);
	});
}

export function AppSessionBootstrap({ children }: { children: ReactNode }) {
	const [hasAppWebViewActivated, setHasAppWebViewActivated] = useState(false);
	const [appSessionStatus, setAppSessionStatus] = useState<'pending' | 'ready' | 'failed'>(
		'pending',
	);

	const { isApp } = useAppConfig();
	const queryClient = useQueryClient();

	useEffect(() => {
		if (!isApp) {
			return;
		}

		const controller = new AbortController();
		const { signal } = controller;

		async function syncSessionFromApp() {
			let hasTransferredSession = false;
			try {
				await waitForRollingPaperActivation(signal);
				if (signal.aborted) {
					return;
				}

				setHasAppWebViewActivated(true);
				const session = await requestRollingPaperSession(signal);
				if (!session || signal.aborted) {
					return;
				}

				// 앱에서 받은 토큰을 롤페에서 사용할 HttpOnly 쿠키로 저장함
				const response = await fetch('/api/session/webview', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(session),
					signal,
				});
				if (signal.aborted) {
					return;
				}
				if (response.status !== 204) {
					throw new Error('롤링페이퍼 초기 인증 실패');
				}
				hasTransferredSession = true;
				// 두 토큰이 모두 기존 쿠키와 같은 경우에만 서버에서 전달한 내 정보 캐시를 재사용함
				if (response.headers.get('X-Rolling-Paper-Session') !== 'unchanged') {
					queryClient.removeQueries({ queryKey: rollingPaperQueries.myInfo.queryKey, exact: true });
				}
			} catch {
				if (!signal.aborted) {
					toast.error('로그인 상태를 이어받지 못했어요. 앱에서 롤링페이퍼를 다시 열어 주세요.');
				}
			} finally {
				// 세션이 없거나 전달에 실패해도 내 정보 조회가 계속 대기하지 않도록 함
				if (!signal.aborted) {
					setAppSessionStatus(hasTransferredSession ? 'ready' : 'failed');
				}
			}
		}

		queueMicrotask(() => {
			if (!signal.aborted) {
				void syncSessionFromApp();
			}
		});

		return () => controller.abort();
	}, [isApp, queryClient]);

	const isAppSessionReady = !isApp || appSessionStatus !== 'pending';

	return (
		<AppWebViewActiveContext.Provider value={!isApp || hasAppWebViewActivated}>
			<AppSessionReadyContext.Provider value={isAppSessionReady}>
				{appSessionStatus === 'ready' && <RollingPaperNotificationNavigation />}
				{children}
			</AppSessionReadyContext.Provider>
		</AppWebViewActiveContext.Provider>
	);
}

export function useAppSessionReady() {
	return useContext(AppSessionReadyContext);
}

export function useAppWebViewActive() {
	return useContext(AppWebViewActiveContext);
}
