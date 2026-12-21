import './globals.css';
import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import NextScript from 'next/script';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { GAInitializer, getGAConfigScript, getGAScriptSrc } from '@dpm-core/analytics';
import { Toaster } from '@dpm-core/shared';
import { parseAppPlatform, parseSafeAreaInsets } from '@dpm-core/webview';

import { AppShell } from '@/components/app-shell-provider';
import { NotificationNavigation } from '@/components/notification-navigation';
import { configureApiTokenProvider } from '@/lib/api-setup';
import { AppConfigProvider } from '@/providers/app-config-provider';
import { BridgeProvider } from '@/providers/bridge-provider';
import { ClientClarityAdapter } from '@/providers/client-clarity-adapter';

import { QueryProvider } from '../providers/query-provider';
import { pretendard } from './fonts';

configureApiTokenProvider();

export const metadata: Metadata = {
	title: 'Dpmcore',
	description: 'Dpmcore',
};

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	maximumScale: 1,
	userScalable: false,
	minimumScale: 1,
	viewportFit: 'cover',
};

const CLARITY_PROJECT_ID = 'yac8zy2ime';

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const headersList = await headers();
	const isApp = headersList.get('x-app-is-app') === 'true';
	const appVersion = headersList.get('x-app-version') ?? null;
	const platform = parseAppPlatform(headersList.get('x-app-platform'));
	const safeAreaInsets = parseSafeAreaInsets(headersList.get('x-app-safe-area-insets'));

	return (
		<html
			lang="ko"
			suppressHydrationWarning
			style={
				{
					'--safe-area-inset-top': `${safeAreaInsets.top}px`,
					'--safe-area-inset-right': `${safeAreaInsets.right}px`,
					'--safe-area-inset-bottom': `${safeAreaInsets.bottom}px`,
					'--safe-area-inset-left': `${safeAreaInsets.left}px`,
				} as React.CSSProperties
			}
		>
			<head>
				<link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
				<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
				<link rel="shortcut icon" href="/favicon.ico" />
				<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
				<link rel="manifest" href="/site.webmanifest" />
			</head>
			<body className={pretendard.variable} suppressHydrationWarning>
				{/* @ts-ignore */}
				<NextScript src={getGAScriptSrc()} />
				<NextScript id="google-analytics">{getGAConfigScript()}</NextScript>
				<QueryProvider>
					<GAInitializer />
					<AppConfigProvider
						isApp={isApp}
						appVersion={appVersion}
						platform={platform}
						safeAreaInsets={safeAreaInsets}
					>
						<ClientClarityAdapter projectId={CLARITY_PROJECT_ID}>
							<BridgeProvider>
								<NotificationNavigation />
								<AppShell>{children}</AppShell>
							</BridgeProvider>
						</ClientClarityAdapter>
					</AppConfigProvider>
					{/* 앱(WebView) 환경에선 Safari Inspector 충돌 + 화면 침범 때문에 비활성화 */}
					{!isApp && <ReactQueryDevtools />}
					<Toaster
						position="top-center"
						visibleToasts={1}
						style={{
							display: 'flex',
							justifyContent: 'center',
							marginTop: 'var(--safe-area-inset-top)',
						}}
						toastOptions={{
							duration: 3_000,
						}}
					/>
				</QueryProvider>
			</body>
		</html>
	);
}
