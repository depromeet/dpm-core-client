'use client';

import { redirect, RedirectType } from 'next/navigation';
import type { ReactNode } from 'react';

import { useMyInfo } from '@/shared/hooks';

interface OnlyDeeperLayout {
	children: ReactNode;
}

export default function OnlyDeeperLayout({ children }: OnlyDeeperLayout) {
	const { data, isPending, isGuest } = useMyInfo();

	if (isPending) {
		return null; // 필요하면 스켈레톤
	}

	if (isGuest || data?.isDeeper !== true) {
		redirect('/', RedirectType.replace);
	}

	return children;
}
