'use client';

import { useRouter } from 'next/navigation';

import { Header } from '@/shared/components';

export function MemberSearchHeader() {
	const router = useRouter();

	return (
		<Header
			leftAddon={
				<Header.Back className="text-label-assistive" onBack={() => router.replace('/')} />
			}
		>
			<Header.Title className="text-label-strong">디퍼 목록</Header.Title>
		</Header>
	);
}
