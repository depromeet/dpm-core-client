'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
	type MutationCacheNotifyEvent,
	type QueryCacheNotifyEvent,
	useQueryClient,
} from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import { RouteError } from '@/shared/components';
import { useMyInfo } from '@/shared/hooks';
import { notifyScreenReady, useAppSessionReady } from '@/shared/webview';

import { AuthMemberContext } from './_auth-member';
import { LoginRequired } from './_login-required';

interface AuthLayoutProps {
	children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
	const ready = useAppSessionReady();
	const { data, isPending, isGuest, isMemberError, refetch } = useMyInfo({ enabled: ready });
	const expired = useSessionExpired();
	const needsLogin = ready && (isGuest || expired);
	const showError = ready && isMemberError;

	useEffect(() => {
		if (needsLogin || showError) {
			return notifyScreenReady();
		}
	}, [needsLogin, showError]);

	if (needsLogin) {
		return <LoginRequired />;
	}

	if (showError) {
		return <RouteError onRetry={() => refetch()} />;
	}

	const member = ready && !isPending ? (data ?? null) : null;
	return <AuthMemberContext value={member}>{children}</AuthMemberContext>;
}

// 화면별 오류 처리 여부와 관계없이 세션 갱신과 재시도까지 끝난 401만 처리한다.
function useSessionExpired() {
	const queryClient = useQueryClient();
	const [expired, setExpired] = useState(false);

	useEffect(() => {
		function handleSessionError(event: QueryCacheNotifyEvent | MutationCacheNotifyEvent) {
			if (event.type !== 'updated' || event.action.type !== 'error') {
				return;
			}
			if (getApiErrorStatus(event.action.error) === 401) {
				setExpired(true);
			}
		}

		const unsubscribeQueries = queryClient.getQueryCache().subscribe(handleSessionError);
		const unsubscribeMutations = queryClient.getMutationCache().subscribe(handleSessionError);
		return () => {
			unsubscribeQueries();
			unsubscribeMutations();
		};
	}, [queryClient]);

	return expired;
}
