import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { Snowfall } from '@/shared/components';
import { AppLayout } from '@/shared/layout';
import { RecipientComposeForm } from '@/shared/rolling-paper/compose';

export const metadata: Metadata = { title: '롤링페이퍼 답장하기' };

interface PageProps {
	params: Promise<{ rollingPaperId: string }>;
}

export default async function Page({ params }: PageProps) {
	const { rollingPaperId: rawId } = await params;
	const rollingPaperId = Number(rawId);
	const isValidId = /^\d+$/.test(rawId) && Number.isSafeInteger(rollingPaperId);

	if (!isValidId || rollingPaperId < 1) {
		redirect('/me');
	}

	return (
		<AppLayout
			className="rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]"
			data-rp-night-page
			data-rp-compose-page
		>
			<Snowfall />
			<RecipientComposeForm target={{ rollingPaperId }} />
		</AppLayout>
	);
}
