import type { Metadata } from 'next';

import { Snowfall } from '@/shared/components';
import { AppLayout, AppLayoutContent } from '@/shared/layout';

import { InvitationWritePage } from './_components';

export const metadata: Metadata = { title: '롤페와 함께 초대장 보내기' };

export default function Page() {
	return (
		<AppLayout className="bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip bg-(image:--background-image-rp-night)">
			<Snowfall />
			<AppLayoutContent>
				<InvitationWritePage />
			</AppLayoutContent>
		</AppLayout>
	);
}
