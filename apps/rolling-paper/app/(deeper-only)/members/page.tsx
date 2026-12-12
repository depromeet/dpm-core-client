import type { Metadata } from 'next';

import { AppLayout } from '@/shared/layout';

import { MemberSearchPage } from './_components';

export const metadata: Metadata = { title: '디퍼 목록' };

export default function Page() {
	return (
		<AppLayout className="bg-background-normal">
			<MemberSearchPage />
		</AppLayout>
	);
}
