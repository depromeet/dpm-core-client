import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Image from 'next/image';

import {
	getInvitationImagePath,
	getInvitationName,
	getInvitationTitle,
	invitationImageSize,
} from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';

import { getRequestOrigin } from '../request-origin';

interface InvitationPageProps {
	params: Promise<{ slug: string }>;
	searchParams: Promise<{ name?: string | string[] }>;
}

const description = '올해가 가기 전 말하지 못한 따뜻한 마음을 전해보세요';

export async function generateMetadata({
	params,
	searchParams,
}: InvitationPageProps): Promise<Metadata> {
	const [{ slug }, { name: rawName }, requestHeaders] = await Promise.all([
		params,
		searchParams,
		headers(),
	]);
	const name = getInvitationName(rawName);
	const title = getInvitationTitle(name);

	return {
		title,
		description,
		metadataBase: getRequestOrigin(requestHeaders),
		openGraph: {
			type: 'website',
			title,
			description,
			images: [
				{
					url: getInvitationImagePath(slug, name),
					...invitationImageSize,
					type: 'image/png',
					alt: title,
				},
			],
		},
	};
}

export default async function Page({ params, searchParams }: InvitationPageProps) {
	const [{ slug }, { name: rawName }] = await Promise.all([params, searchParams]);
	const name = getInvitationName(rawName);
	const title = getInvitationTitle(name);

	return (
		<AppLayout className="bg-rp-night-950 items-center justify-center px-4">
			<h1 className="sr-only">{title}</h1>
			<Image
				src={getInvitationImagePath(slug, name)}
				alt={description}
				{...invitationImageSize}
				priority
				unoptimized
				className="h-auto w-full"
			/>
		</AppLayout>
	);
}
