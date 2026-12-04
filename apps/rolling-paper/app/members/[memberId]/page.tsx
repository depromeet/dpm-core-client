import type { Viewport } from 'next';

import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

import { RecipientPage } from './_components';
import styles from './page.module.css';

export const viewport: Viewport = { themeColor: '#02071c' };

interface RecipientPageProps {
	params: Promise<{ memberId: string }>;
}

export default async function Recipient({ params }: RecipientPageProps) {
	const { memberId } = await params;

	return (
		<AppLayout
			className={cn(
				'bg-rp-night-950 text-rp-label-night relative isolate bg-(image:--background-image-rp-night)',
				styles.page,
			)}
			safeAreaEdges={['right', 'left']}
		>
			<RecipientPage memberId={memberId} />
		</AppLayout>
	);
}
