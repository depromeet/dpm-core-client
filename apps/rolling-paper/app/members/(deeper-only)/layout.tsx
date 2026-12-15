'use client';

import { redirect, RedirectType } from 'next/navigation';
import type { ReactNode } from 'react';

import { QueryRetry } from '@/shared/components/query-retry';
import { useMyInfo } from '@/shared/hooks';
import { AppLayout } from '@/shared/layout';
import { useAppSessionReady } from '@/shared/webview';

import { MemberSearchHeader } from './_components/member-search-header';

interface OnlyDeeperLayout {
	children: ReactNode;
}

export default function OnlyDeeperLayout({ children }: OnlyDeeperLayout) {
	const isAppSessionReady = useAppSessionReady();
	const { data, isPending, isGuest, isMemberError, isFetching, refetch } = useMyInfo(
		isAppSessionReady,
		{ throwOnError: false },
	);

	if (!isAppSessionReady || isPending || isMemberError) {
		return (
			<AppLayout className="bg-background-normal">
				<MemberSearchHeader />
				{isAppSessionReady && isMemberError ? (
					<QueryRetry
						message="내 정보를 불러오지 못했어요"
						isFetching={isFetching}
						onRetry={() => refetch()}
					/>
				) : null}
			</AppLayout>
		);
	}

	if (isGuest || data?.isDeeper !== true) {
		redirect('/', RedirectType.replace);
	}

	return children;
}
