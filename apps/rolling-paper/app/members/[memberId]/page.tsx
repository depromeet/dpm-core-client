import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { AppLayout } from '@/shared/layout';
import { MemberRouteFrom } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import { RecipientPage } from './_components';
import styles from './page.module.css';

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

	return (
		<AppLayout
			className={cn(
				'rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]',
				styles.page,
			)}
		>
			<RecipientPage memberId={memberId} isReply={isReply} />
		</AppLayout>
	);
}
