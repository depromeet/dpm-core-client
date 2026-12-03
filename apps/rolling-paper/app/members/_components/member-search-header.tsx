'use client';

import { Header } from '@/shared/components';

export function MemberSearchHeader() {
	return (
		<Header leftAddon={<Header.Back className="text-label-assistive" fallback="/" />}>
			<Header.Title className="text-label-strong">디퍼 목록</Header.Title>
		</Header>
	);
}
