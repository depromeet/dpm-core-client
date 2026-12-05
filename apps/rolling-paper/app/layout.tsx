import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';

import { AppShell } from '@/shared/layout';
import { Providers } from '@/shared/providers';

import './globals.css';
import { parseDPMAppUserAgent } from '@/shared/webview';

const title = '디프만 롤링페이퍼';
const description = '올해가 가기 전에 디프만에서 함께한 친구에게 따뜻한 한마디를 전해보세요.';

export const metadata: Metadata = {
	title,
	description,
	openGraph: {
		type: 'website',
		locale: 'ko_KR',
		siteName: title,
		title,
		description,
	},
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
