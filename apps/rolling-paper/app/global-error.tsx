'use client';

import { useEffect } from 'react';

import { notifyScreenReady } from '@/shared/webview/notify-screen-ready';

import { RouteError } from './_components/route-error';
import './globals.css';

export default function GlobalError() {
	useEffect(notifyScreenReady, []);

	return (
		<html lang="ko">
			<head>
				<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
				<title>페이지를 불러오지 못했어요 | 디프만 롤링페이퍼</title>
			</head>
			<body>
				<RouteError onRetry={() => window.location.reload()} />
			</body>
		</html>
	);
}
