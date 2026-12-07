import type { Metadata } from 'next';

import { AppLayout } from '@/shared/layout';

import { MyPage } from './_components';

export const metadata: Metadata = { title: '마이페이지' };

export default function Page() {
	return (
		<AppLayout
			data-rp-mypage
			className="rp-wide-background bg-background-subtle pb-0! [--rp-wide-background-color:var(--color-background-subtle)]"
		>
			<MyPage />
		</AppLayout>
	);
}
