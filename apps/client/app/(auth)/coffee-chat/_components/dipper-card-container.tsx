'use client';

import { useQuery } from '@tanstack/react-query';

import { getDipperCardQuery } from '@/remotes/queries/coffee-chat';

import type { DipperCardSource } from '../_lib/dipper-card';
import { DipperCardScreen } from './dipper-card-screen';

/** 디퍼 명함 컨테이너 · 명함을 불러와 화면에 넘기고, 불러오는 중 · 실패 화면을 그려요. */
export const DipperCardContainer = ({
	memberId,
	source,
}: {
	memberId: number;
	source: DipperCardSource;
}) => {
	const { data, isError, refetch, isRefetching } = useQuery(getDipperCardQuery(memberId));

	if (data) return <DipperCardScreen card={data} source={source} />;
	if (isError) return <DipperCardError onRetry={() => refetch()} isRetrying={isRefetching} />;
	return <DipperCardSkeleton />;
};

export const DipperCardSkeleton = () => (
	<output aria-label="디퍼 명함을 불러오는 중" className="flex h-dvh flex-col bg-white">
		<span className="bg-coffeechat-hero block h-[220px] w-full" />
		<span className="relative -mt-6 flex flex-col gap-4 rounded-t-3xl bg-white px-4 pt-6">
			<span className="block h-5 w-24 animate-pulse rounded bg-gray-100" />
			<span className="block h-4 w-3/4 animate-pulse rounded bg-gray-100" />
			<span className="block h-20 w-full animate-pulse rounded-2xl bg-gray-100" />
			<span className="block h-12 w-full animate-pulse rounded-xl bg-gray-100" />
		</span>
	</output>
);

export const DipperCardError = ({
	onRetry,
	isRetrying = false,
}: {
	onRetry: () => void;
	isRetrying?: boolean;
}) => (
	<div className="flex h-dvh flex-col items-center justify-center gap-4 bg-white px-5 text-center">
		<p className="text-body1 font-semibold text-gray-900">명함을 불러오지 못했어요</p>
		<p className="text-body2 font-medium text-gray-500">잠시 후 다시 시도해 주세요.</p>
		<button
			type="button"
			disabled={isRetrying}
			onClick={onRetry}
			className="h-11 cursor-pointer rounded-xl bg-gray-900 px-5 text-body2 font-semibold text-white disabled:bg-gray-200 disabled:text-gray-400"
		>
			다시 불러오기
		</button>
	</div>
);
