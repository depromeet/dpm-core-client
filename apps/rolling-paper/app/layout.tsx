import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { AppShell } from '@/shared/layout';
import { Providers } from '@/shared/providers';

import './globals.css';
import { parseDPMAppUserAgent } from '@/shared/webview';

export const metadata: Metadata = {
	title: '디프만 롤링페이퍼',
	robots: { index: false },
};

export const viewport: Viewport = { viewportFit: 'cover' };

export default async function RootLayout({
	children,
}: Readonly<{
	children: ReactNode;
}>) {
	const requestHeaders = await headers();
	const appConfig = parseDPMAppUserAgent(requestHeaders.get('user-agent') ?? '');

	return (
		<html lang="ko">
			<body className="min-h-dvh text-label-normal">
				<Providers appConfig={appConfig}>
					<AppShell>{children}</AppShell>
				</Providers>
			</body>
		</html>
	);
}
