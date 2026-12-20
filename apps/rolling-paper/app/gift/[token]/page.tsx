import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';

import { accessCookieName, refreshCookieName } from '@/shared/api';
import { Snowfall } from '@/shared/components';
import { getGiftImagePath, invitationImageSize } from '@/shared/invitation';
import { getRequestOrigin } from '@/shared/invitation/server';
import { AppLayout, AppLayoutContent } from '@/shared/layout';
import { parseDPMAppUserAgent } from '@/shared/webview';

import { GiftPage } from './_components';
import { getGiftPreview } from './_utils';

interface PageProps {
	params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const { token } = await params;
	const gift = await getGiftPreview(token);
	if (!gift) {
		return {};
	}
	const title = `${gift.senderName}님이 롤링페이퍼를 남겼어요`;
	const description = '가입하면 바로 열어볼 수 있어요';
	return {
		title,
		description,
		metadataBase: getRequestOrigin(await headers()),
		openGraph: {
			type: 'website',
			title,
			description,
			images: [
				{ url: getGiftImagePath(token), ...invitationImageSize, type: 'image/png', alt: title },
			],
		},
	};
}

export default async function Page({ params }: PageProps) {
	const [{ token }, cookieStore, requestHeaders] = await Promise.all([
		params,
		cookies(),
		headers(),
	]);
	const gift = await getGiftPreview(token);
	if (!gift) {
		notFound();
	}
	const { isApp } = parseDPMAppUserAgent(requestHeaders.get('user-agent') ?? '');
	const initialGuest =
		!isApp && !cookieStore.has(accessCookieName) && !cookieStore.has(refreshCookieName);

	return (
		<AppLayout className="bg-rp-night-950 text-rp-label-kv relative isolate overflow-clip bg-(image:--background-image-rp-kv)">
			<AppLayoutContent>
				<Snowfall />
				<GiftPage key={token} token={token} gift={gift} initialGuest={initialGuest} />
			</AppLayoutContent>
		</AppLayout>
	);
}
