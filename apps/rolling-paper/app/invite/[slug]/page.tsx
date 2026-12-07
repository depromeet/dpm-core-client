import type { Metadata } from 'next';
import { headers } from 'next/headers';

import {
	getInvitationImagePath,
	getInvitationName,
	getInvitationPath,
	getInvitationTitle,
	invitationImageSize,
} from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { MemberRouteFrom } from '@/shared/rolling-paper';

import { mockMembers } from '../../members/_data/mock-members';
import { getRequestOrigin } from '../request-origin';
import { InvitationPage, SelfInvitationRedirect } from './_components';

interface PageProps {
	params: Promise<{ slug: string }>;
	searchParams: Promise<{ name?: string | string[]; viewer?: string | string[] }>;
}

const description = '올해가 가기 전 말하지 못한 따뜻한 마음을 전해보세요';

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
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

// TODO: queryClient로 query해서 분기치기
// 가져오는 동안 로딩 보여주고, 상태에 맞는 화면 보여주기
export default async function Page({ params, searchParams }: PageProps) {
	const [{ slug }, { name: rawName, viewer }] = await Promise.all([params, searchParams]);
	const invitationName = getInvitationName(rawName);
	const [fallbackOwner] = mockMembers;
	const owner =
		rawName === undefined
			? fallbackOwner
			: mockMembers.find((member) => member.name === invitationName);
	const name = invitationName ?? fallbackOwner.name;
	// TODO: 보러가기 클릭 시 상대방 롤페 목록 -> 롤페 쓰기로 보내기
	const writeHref = owner ? `/members/${owner.id}/write?from=${MemberRouteFrom.Invite}` : undefined;
	const invitationPath = getInvitationPath(slug, invitationName);

	return (
		<AppLayout
			data-rp-night-page
			className="rp-wide-background bg-rp-night-950 text-rp-label-kv relative isolate [--rp-wide-background-image:var(--background-image-rp-kv)]"
		>
			{viewer === 'self' ? (
				<SelfInvitationRedirect />
			) : (
				<InvitationPage name={name} invitationPath={invitationPath} writeHref={writeHref} />
			)}
		</AppLayout>
	);
}
