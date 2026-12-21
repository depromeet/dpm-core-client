import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AppLayout, AppLayoutContent } from '@/shared/layout';
import { MemberRouteFrom } from '@/shared/rolling-paper';
import {
	RecipientPage,
	RecipientPageSkeleton,
	recipientPageClassName,
} from '@/shared/rolling-paper/recipient';

import { AuthContent } from '../../_auth-member';

export const metadata: Metadata = { title: '친구 롤링페이퍼' };

interface PageProps {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ from?: string | string[] }>;
}

export default async function Page({ params, searchParams }: PageProps) {
	const [{ memberId: rawMemberId }, { from }] = await Promise.all([params, searchParams]);
	const memberId = Number(rawMemberId);
	const isReply = from === MemberRouteFrom.Me;
	const isValidFrom = from === undefined || isReply;

	const isInvalidAccess = Number.isNaN(memberId) || !isValidFrom;
	if (isInvalidAccess) {
		redirect('/');
	}

	const backHref = isReply ? '/me' : '/members';
	const writeHref = `/members/${memberId}/write${isReply ? `?from=${MemberRouteFrom.Me}` : ''}`;

	return (
		<AppLayout className={recipientPageClassName}>
			<AppLayoutContent>
				<AuthContent fallback={<RecipientPageSkeleton backHref={backHref} />}>
					<RecipientPage target={{ memberId }} backHref={backHref} writeHref={writeHref} />
				</AuthContent>
			</AppLayoutContent>
		</AppLayout>
	);
}
