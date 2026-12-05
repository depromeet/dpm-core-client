'use client';

import { AppLayout } from '@/shared/layout';

export function MyPageHeader() {
	return (
		<AppLayout.Header
			className="bg-background-subtle"
			leftAddon={
				<AppLayout.Header.Back
					fallback="/"
					className="relative text-icon-noraml after:absolute after:-inset-2.5"
					aria-label="뒤로 가기"
				/>
			}
		>
			<AppLayout.Header.Title className="text-label-strong">마이페이지</AppLayout.Header.Title>
		</AppLayout.Header>
	);
}
