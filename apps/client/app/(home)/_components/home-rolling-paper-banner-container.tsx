'use client';

import { ErrorBoundary, Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Skeleton } from '@dpm-core/shared';

import { getRollingPaperEventStatusQuery } from '@/remotes/queries/rolling-paper';

import { HomeRollingPaperBanner } from './home-rolling-paper-banner';

export function HomeRollingPaperBannerContainer() {
	return (
		<ErrorBoundary fallback={() => null}>
			<Suspense fallback={<HomeRollingPaperBannerSkeleton />}>
				<RollingPaperEventBanner />
			</Suspense>
		</ErrorBoundary>
	);
}

function HomeRollingPaperBannerSkeleton() {
	return (
		<output className="block px-4 pb-4" aria-label="롤링페이퍼 이벤트 불러오는 중">
			<Skeleton className="h-17 w-full rounded-xl bg-background-heavy" />
		</output>
	);
}

function RollingPaperEventBanner() {
	const { data: status } = useSuspenseQuery(getRollingPaperEventStatusQuery);

	const isOpen = status === 'OPEN';

	if (!isOpen) {
		return null;
	}

	return <HomeRollingPaperBanner />;
}
