import type { Metadata } from 'next';

import { AppLayout, AppLayoutContent } from '@/shared/layout';

import { MyRollingPaperPage } from './_components';

export const metadata: Metadata = { title: '내 롤링페이퍼' };

interface PageProps {
	searchParams: Promise<{
		rollingPaperId?: string | string[];
		notificationVisit?: string;
	}>;
}

export default async function Page({ searchParams }: PageProps) {
	const { rollingPaperId, notificationVisit } = await searchParams;
	const hasNotificationId = typeof rollingPaperId === 'string' && /^[1-9]\d*$/.test(rollingPaperId);
	const notificationId = hasNotificationId ? Number(rollingPaperId) : undefined;
	const receivedLetterId = Number.isSafeInteger(notificationId) ? notificationId : undefined;
	return (
		<AppLayout className="bg-rp-night-950 text-rp-label-night relative isolate before:pointer-events-none before:fixed before:inset-0 before:-z-10 before:bg-(image:--background-image-rp-night) supports-[-webkit-touch-callout:none]:h-dvh supports-[-webkit-touch-callout:none]:overflow-clip">
			<AppLayoutContent>
				<MyRollingPaperPage
					receivedLetterId={receivedLetterId}
					notificationVisit={notificationVisit}
				/>
			</AppLayoutContent>
		</AppLayout>
	);
}
