'use client';

import { useEffect } from 'react';
import { useQueryErrorResetBoundary } from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import { RouteError } from '@/shared/components';
import { notifyScreenReady } from '@/shared/webview';

import { LoginRequired } from './_login-required';

interface AuthErrorProps {
	error: Error;
	reset: () => void;
}

export default function AuthError({ error, reset }: AuthErrorProps) {
	const queryBoundary = useQueryErrorResetBoundary();
	useEffect(() => notifyScreenReady(), []);

	if (getApiErrorStatus(error) === 401) {
		return <LoginRequired />;
	}

	return (
		<RouteError
			onRetry={() => {
				queryBoundary.reset();
				reset();
			}}
		/>
	);
}
