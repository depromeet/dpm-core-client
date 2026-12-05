import type { Viewport } from 'next';

import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

import { RecipientPage } from './_components';
import styles from './page.module.css';

export const viewport: Viewport = { themeColor: '#02071c' };

interface PageProps {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ from?: string }>;
}

export default async function Page({ params, searchParams }: PageProps) {
	const [{ memberId }, { from }] = await Promise.all([params, searchParams]);

	return (
		<AppLayout
			className={cn(
				'rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]',
				styles.page,
			)}
			safeAreaEdges={['right', 'left']}
		>
			<RecipientPage memberId={memberId} isReply={from === 'me'} />
		</AppLayout>
	);
}
