import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AppLayout } from '@/shared/layout';
import { MemberRouteFrom } from '@/shared/rolling-paper';

import { ComposePage } from './_components';

export const metadata: Metadata = { title: '롤링페이퍼 쓰기' };

interface PageProps {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ from?: string | string[] }>;
}

export default async function Page({ params, searchParams }: PageProps) {
	const [{ memberId: rawMemberId }, { from }] = await Promise.all([params, searchParams]);
	const memberId = Number(rawMemberId);
	const isInvalidAccess =
		Number.isNaN(memberId) || (from !== undefined && from !== MemberRouteFrom.Me);
	if (isInvalidAccess) {
		redirect('/');
	}
	if (from === MemberRouteFrom.Me) {
		redirect('/me');
	}

	return (
		<AppLayout
			className="rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]"
			data-rp-night-page
			data-rp-compose-page
		>
			<ComposePage memberId={memberId} />
		</AppLayout>
	);
}
