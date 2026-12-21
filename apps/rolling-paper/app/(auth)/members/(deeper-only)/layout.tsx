'use client';

import { redirect, RedirectType } from 'next/navigation';
import type { ReactNode } from 'react';

import { AppLayout } from '@/shared/layout';

import { useAuthMember } from '../../_auth-member';
import { MemberSearchHeader } from './_components/member-search-header';

interface OnlyDeeperLayoutProps {
	children: ReactNode;
}

export default function OnlyDeeperLayout({ children }: OnlyDeeperLayoutProps) {
	const member = useAuthMember();
	if (!member) {
		return (
			<AppLayout className="bg-background-normal">
				<MemberSearchHeader />
			</AppLayout>
		);
	}

	if (!member.isDeeper) {
		redirect('/', RedirectType.replace);
	}
	return children;
}
