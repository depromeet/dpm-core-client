'use client';

import { useEffect, useRef } from 'react';
import { toast } from '@depromeet/dpm-system';

import { useAppConfig } from './app-config-provider';
import { useBridgeStatus, useBridgeStore } from './bridge-provider';

export function AppSessionBootstrap() {
	const hasRequestedSession = useRef(false);

	const { isApp } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const getSession = useBridgeStore((bridge) => bridge.getRollingPaperSession);
	const canGetSession =
		isApp && isWebViewBridgeAvailable && isNativeMethodAvailable('getRollingPaperSession');

	useEffect(() => {
		if (!canGetSession || hasRequestedSession.current) {
			return;
		}
		hasRequestedSession.current = true;

		async function connectSession() {
			try {
				const session = await getSession();
				if (!session) {
					return;
				}

				const response = await fetch('/api/session/webview', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(session),
				});
				if (response.status !== 204) {
					throw new Error('롤링페이퍼 초기 인증 실패');
				}
			} catch {
				toast.error('로그인 상태를 이어받지 못했어요. 앱에서 롤링페이퍼를 다시 열어 주세요.');
			}
		}

		connectSession();
	}, [canGetSession, getSession]);

	return null;
}
