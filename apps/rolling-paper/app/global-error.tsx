'use client';

import { useEffect } from 'react';
import { captureException } from '@sentry/browser';

import { RouteError } from '@/shared/components';
import { sentryDsn } from '@/shared/sentry';
import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import './globals.css';

interface GlobalErrorProps {
	error: Error & { digest?: string };
}

export default function GlobalError({ error }: GlobalErrorProps) {
	useEffect(() => {
		if (sentryDsn) {
			captureException(error, { tags: { digest: error.digest } });
		}
	}, [error]);
	useEffect(notifyScreenReady, []);

	return (
		<html lang="ko">
			<head>
				<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
				<title>페이지를 불러오지 못했어요 | 디프만 롤링페이퍼</title>
			</head>
			<body>
				<RouteError />
			</body>
		</html>
	);
}
