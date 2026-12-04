import type { Viewport } from 'next';

import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

import { RecipientPage } from './_components';
import styles from './page.module.css';

export const viewport: Viewport = { themeColor: '#02071c' };

interface RecipientPageProps {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ from?: string }>;
}

export default async function Recipient({ params, searchParams }: RecipientPageProps) {
	const [{ memberId }, { from }] = await Promise.all([params, searchParams]);

	return (
		<AppLayout
			className={cn(
				'bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip bg-(image:--background-image-rp-night)',
				styles.page,
			)}
			safeAreaEdges={['right', 'left']}
		>
			<RecipientPage memberId={memberId} isReply={from === 'me'} />
		</AppLayout>
	);
}
