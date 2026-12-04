'use client';

import { Header } from '@/shared/components';

export function MemberSearchHeader() {
	return (
		<div className="sticky top-0 z-10 shrink-0 bg-background-normal pt-safe-area-top">
			<Header leftAddon={<Header.Back className="text-label-assistive" fallback="/" />}>
				<Header.Title className="text-label-strong">디퍼 목록</Header.Title>
			</Header>
		</div>
	);
}
