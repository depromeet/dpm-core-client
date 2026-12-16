'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Skeleton } from '@dpm-core/shared';

import emptyDipperLatte from '@/assets/images/coffee-chat/empty-dipper-latte.svg';
import { Chip } from '@/components/coffee-chat/chip';

import {
	DIPPER_PAGE_SIZE,
	DIPPER_PART_FILTER_LABELS,
	DIPPER_PART_FILTERS,
	type DipperPartFilter,
	type FetchOpenDippers,
} from '../_lib/coffee-chat-home';
import { CoffeeChatDipperListItem } from './coffee-chat-dipper-list-item';

interface CoffeeChatDipperSectionProps {
	fetchOpenDippers: FetchOpenDippers;
}

/** 같은 기수에서 커피챗을 열어둔 디퍼를 파트별로 거르고, 페이지 단위로 이어 불러와요. */
export const CoffeeChatDipperSection = ({ fetchOpenDippers }: CoffeeChatDipperSectionProps) => {
	const sectionRef = useRef<HTMLElement>(null);
	const [part, setPart] = useState<DipperPartFilter>('ALL');
	const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
		useInfiniteQuery({
			queryKey: ['coffee-chat', 'open-dippers', part],
			queryFn: ({ pageParam }) =>
				fetchOpenDippers({ part, page: pageParam, size: DIPPER_PAGE_SIZE }),
			initialPageParam: 0,
			getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
		});

	const dippers = data?.pages.flatMap((page) => page.dippers) ?? [];
	const totalCount = data?.pages[0]?.totalCount ?? 0;
	const isEmpty = !isPending && !isError && dippers.length === 0;

	const handleSelectPart = (nextPart: DipperPartFilter) => {
		if (nextPart === part) return;
		setPart(nextPart);
		const section = sectionRef.current;
		if (section && section.getBoundingClientRect().top < 0) {
			section.scrollIntoView({ block: 'start' });
		}
	};

	return (
		<section ref={sectionRef} aria-labelledby="open-dippers-title" className="flex flex-col gap-4">
			<h2 id="open-dippers-title" className="flex items-center gap-1.5 text-title1 font-bold">
				<span className="text-gray-900">커피챗을 열어둔 디퍼</span>
				{!isPending && !isEmpty ? (
					<span className="text-coffeechat-accent">{totalCount}</span>
				) : null}
			</h2>
			<div className="flex flex-col gap-3">
				<fieldset className="scrollbar-hide -mx-4 flex min-w-0 gap-2 overflow-x-auto px-4">
					<legend className="sr-only">파트</legend>
					{DIPPER_PART_FILTERS.map((filter) => (
						<Chip key={filter} selected={filter === part} onClick={() => handleSelectPart(filter)}>
							{DIPPER_PART_FILTER_LABELS[filter]}
						</Chip>
					))}
				</fieldset>
				{isPending ? <DipperListSkeleton /> : null}
				{isError ? (
					<p className="py-10 text-center text-body2 text-label-assistive">
						디퍼 목록을 불러오지 못했어요
					</p>
				) : null}
				{isEmpty ? <DipperEmpty /> : null}
				{dippers.length > 0 ? (
					<ul aria-label="열어둔 디퍼" className="flex flex-col gap-3">
						{dippers.map((dipper) => (
							<li key={dipper.memberId}>
								<CoffeeChatDipperListItem dipper={dipper} />
							</li>
						))}
					</ul>
				) : null}
				{hasNextPage ? (
					<LoadMoreTrigger isLoading={isFetchingNextPage} onVisible={fetchNextPage} />
				) : null}
			</div>
		</section>
	);
};

const DipperEmpty = () => (
	<div className="flex flex-col items-center gap-3 rounded-[20px] bg-gray-50 px-5 py-8 text-center">
		<Image src={emptyDipperLatte} alt="" width={96} height={96} />
		<div className="flex flex-col gap-2">
			<p className="text-body1 font-semibold text-gray-900">아직 커피챗을 열어둔 디퍼가 없어요</p>
			<p className="text-body2 font-medium tracking-[-0.02em] text-gray-500">
				디퍼가 커피챗을 열면 여기에 보여요.
			</p>
		</div>
	</div>
);

const DipperListSkeleton = () => (
	<output aria-label="디퍼 목록 불러오는 중" className="flex flex-col gap-3">
		{Array.from({ length: 3 }, (_, index) => (
			<Skeleton key={index} className="h-[68px] w-full rounded-xl bg-gray-100" />
		))}
	</output>
);

/** 목록 끝이 화면에 보이면 다음 페이지를 불러와요. */
const LoadMoreTrigger = ({
	isLoading,
	onVisible,
}: {
	isLoading: boolean;
	onVisible: () => void;
}) => {
	const triggerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const trigger = triggerRef.current;
		if (!trigger || isLoading) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry?.isIntersecting) onVisible();
		});
		observer.observe(trigger);
		return () => observer.disconnect();
	}, [isLoading, onVisible]);

	return (
		<div ref={triggerRef} className="flex h-10 items-center justify-center">
			{isLoading ? <span className="text-caption1 text-label-assistive">불러오는 중</span> : null}
		</div>
	);
};
