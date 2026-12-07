'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { AppLayout } from '@/shared/layout';

interface MemberSearchHeaderProps {
	children: ReactNode;
}

export function MemberSearchHeader({ children }: MemberSearchHeaderProps) {
	const router = useRouter();

	return (
		<AppLayout.Header
			className="rp-wide-background [--rp-wide-background-color:var(--color-background-normal)]"
			bottomAddon={children}
			leftAddon={
				<AppLayout.Header.Back
					className="text-label-assistive"
					onBack={() => router.replace('/')}
				/>
			}
		>
			<AppLayout.Header.Title className="text-label-strong">디퍼 목록</AppLayout.Header.Title>
		</AppLayout.Header>
	);
}
