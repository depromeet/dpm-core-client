import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';

import { accessCookieName, refreshCookieName } from '@/shared/api/session-cookie';
import { Snowfall } from '@/shared/components';
import {
	getInvitationImagePath,
	getInvitationTitle,
	invitationImageSize,
	invitationShareMessage,
} from '@/shared/invitation';
import { AppLayout, AppLayoutContent } from '@/shared/layout';
import { parseDPMAppUserAgent } from '@/shared/webview/browser';

import { getRequestOrigin } from '../request-origin';
import { InvitationPage, SelfInvitationRedirect } from './_components';
import { getInvitationPreview } from './_utils/get-invitation-preview';

interface PageProps {
	params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
	const [{ slug }, requestHeaders] = await Promise.all([params, headers()]);
	const invitation = await getInvitationPreview(slug);

	if (!invitation) {
		return {};
	}

	const title = getInvitationTitle(invitation.ownerName);

	return {
		title,
		description: invitationShareMessage,
		metadataBase: getRequestOrigin(requestHeaders),
		openGraph: {
			type: 'website',
			title,
			description: invitationShareMessage,
			images: [
				{
					url: getInvitationImagePath(slug),
					...invitationImageSize,
					type: 'image/png',
					alt: title,
				},
			],
		},
	};
}

export default async function Page({ params }: PageProps) {
	const [{ slug }, cookieStore, requestHeaders] = await Promise.all([params, cookies(), headers()]);
	const { isApp } = parseDPMAppUserAgent(requestHeaders.get('user-agent') ?? '');
	const accessToken = isApp ? undefined : cookieStore.get(accessCookieName)?.value;
	const initialGuest = !isApp && !accessToken && !cookieStore.has(refreshCookieName);
	const invitation = await (accessToken
		? getInvitationPreview(slug, accessToken)
		: getInvitationPreview(slug));

	if (!invitation) {
		notFound();
	}

	return (
		<AppLayout className="bg-rp-night-950 text-rp-label-kv relative isolate overflow-clip bg-(image:--background-image-rp-kv)">
			<AppLayoutContent>
				{invitation.isMine ? (
					<SelfInvitationRedirect />
				) : (
					<>
						<Snowfall />
						<InvitationPage slug={slug} invitation={invitation} initialGuest={initialGuest} />
					</>
				)}
			</AppLayoutContent>
		</AppLayout>
	);
}
