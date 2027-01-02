'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, toast } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { Chip } from '@/components/coffee-chat/chip';
import { ChevronDownSmallIcon } from '@/components/coffee-chat/icons';
import { getCoffeeChatOverviewQuery } from '@/remotes/queries/coffee-chat';

import { COFFEE_CHAT_ROUTES } from '../_lib/coffee-chat-home';
import {
	DIMMED_ROW_STATES,
	EMPTY_DIRECTION_MESSAGES,
	filterByDirection,
	getMyCoffeeChatRowState,
	groupByMonth,
	isMyCoffeeChatEmpty,
	MY_COFFEE_CHAT_DIRECTION_FILTER_LABELS,
	MY_COFFEE_CHAT_DIRECTION_FILTERS,
	MY_COFFEE_CHAT_TAB_LABELS,
	MY_COFFEE_CHAT_TABS,
	type MyCoffeeChat,
	type MyCoffeeChatDirectionFilter,
	type MyCoffeeChatOverview,
	type MyCoffeeChatTab,
} from '../_lib/my-coffee-chat';
import { CoffeeChatHeroSection } from './coffee-chat-hero-section';
import { MyCoffeeChatListItem } from './my-coffee-chat-list-item';
import { TalkMenuDrinkIllustration } from './talk-menu-drink';

interface MyCoffeeChatScreenProps {
	overview: MyCoffeeChatOverview;
	initialTab?: MyCoffeeChatTab;
	initialDirection?: MyCoffeeChatDirectionFilter;
}

/** 내 커피챗 페이지 컨테이너 · 받은 신청에 응답한 결과가 바로 보이도록 커피챗 캐시를 읽어요. */
export const MyCoffeeChatPageContent = (props: Omit<MyCoffeeChatScreenProps, 'overview'>) => {
	const { data } = useQuery(getCoffeeChatOverviewQuery);
	return <MyCoffeeChatScreen {...props} overview={data} />;
};

export const MyCoffeeChatScreen = ({
	overview,
	initialTab = 'requests',
	initialDirection = 'all',
}: MyCoffeeChatScreenProps) => {
	const router = useRouter();
	const pathname = usePathname();
	const [tab, setTab] = useState(initialTab);
	const [direction, setDirection] = useState(initialDirection);

	// 탭 · 칩은 주소에도 남겨서 뒤로 왔을 때 같은 목록을 보여줘요.
	const syncSearchParams = (
		nextTab: MyCoffeeChatTab,
		nextDirection: MyCoffeeChatDirectionFilter,
	) => {
		const params = new URLSearchParams({ tab: nextTab });
		if (nextDirection !== 'all') params.set('direction', nextDirection);
		router.replace(`${pathname}?${params.toString()}`, { scroll: false });
	};

	const handleSelectTab = (nextTab: MyCoffeeChatTab) => {
		setTab(nextTab);
		syncSearchParams(nextTab, direction);
	};

	const handleSelectDirection = (nextDirection: MyCoffeeChatDirectionFilter) => {
		setDirection(nextDirection);
		syncSearchParams(tab, nextDirection);
	};

	const counts = {
		requests: overview.requests.length,
		history: overview.history.length,
	} satisfies Record<MyCoffeeChatTab, number>;

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<MyCoffeeChatAppBar />
			{isMyCoffeeChatEmpty(overview) ? (
				<NoCoffeeChatState />
			) : (
				<main className="flex flex-1 flex-col pb-10">
					{overview.upcoming.length > 0 ? (
						<section aria-labelledby="my-coffee-chat-upcoming" className="pt-2 pb-5">
							<h2
								id="my-coffee-chat-upcoming"
								className="px-4 pb-3 text-title2 font-bold text-gray-900"
							>
								예정된 커피챗 <span className="text-[#5E83FE]">{overview.upcoming.length}</span>
							</h2>
							<div className="px-4">
								<CoffeeChatHeroSection
									heroCard={{ case: 'UPCOMING', coffeeChats: overview.upcoming }}
								/>
							</div>
						</section>
					) : null}
					<div className="h-2 bg-gray-50" aria-hidden="true" />
					<div role="tablist" aria-label="내 커피챗 목록" className="flex px-4 pt-2">
						{MY_COFFEE_CHAT_TABS.map((item) => {
							const isSelected = item === tab;
							return (
								<button
									key={item}
									type="button"
									role="tab"
									id={`my-coffee-chat-tab-${item}`}
									aria-selected={isSelected}
									aria-controls={`my-coffee-chat-panel-${item}`}
									onClick={() => handleSelectTab(item)}
									className={cn(
										'flex-1 cursor-pointer border-b-2 py-3 text-body1 transition-colors',
										isSelected
											? 'border-gray-900 font-bold text-gray-900'
											: 'border-gray-100 font-medium text-gray-400',
									)}
								>
									{MY_COFFEE_CHAT_TAB_LABELS[item]} {counts[item]}
								</button>
							);
						})}
					</div>
					<div
						role="tabpanel"
						id={`my-coffee-chat-panel-${tab}`}
						aria-labelledby={`my-coffee-chat-tab-${tab}`}
						className="flex flex-1 flex-col px-4 pt-4"
					>
						{tab === 'requests' ? (
							<RequestsPanel
								coffeeChats={overview.requests}
								direction={direction}
								onSelectDirection={handleSelectDirection}
								onSelectUpcoming={handleSelectUpcoming}
							/>
						) : (
							<HistoryPanel overview={overview} />
						)}
					</div>
				</main>
			)}
		</div>
	);
};

/** 예정된 커피챗 카드로 옮겨요. 여러 장이면 가로로 넘겨 그 카드를 보여줘요. */
const handleSelectUpcoming = (coffeeChatId: number) => {
	document
		.querySelector(`[data-coffee-chat-id="${coffeeChatId}"]`)
		?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'start' });
};

/** 신청 · 지난 커피챗 · 예정된 커피챗이 하나도 없을 때 */
const NoCoffeeChatState = () => (
	<main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 pb-20 text-center">
		<TalkMenuDrinkIllustration drink="hot-coffee" size={96} />
		<div className="flex flex-col gap-1">
			<p className="text-title2 font-bold text-gray-900">아직 커피챗을 한 적이 없어요</p>
			<p className="text-body2 font-medium text-gray-500">열어둔 디퍼에게 먼저 신청해보세요.</p>
		</div>
		<Link
			href={COFFEE_CHAT_ROUTES.home}
			className="rounded-lg bg-gray-900 px-5 py-3 text-body1 font-semibold text-white"
		>
			디퍼 찾아보기
		</Link>
	</main>
);

const MyCoffeeChatAppBar = () => {
	const router = useRouter();

	const handleBackClick = () => {
		if (window.history.length > 1) {
			router.back();
			return;
		}
		router.replace(COFFEE_CHAT_ROUTES.home);
	};

	return (
		<header className="relative flex h-12 shrink-0 items-center justify-between px-3">
			<button
				type="button"
				aria-label="뒤로 가기"
				onClick={handleBackClick}
				className="flex size-8 cursor-pointer items-center justify-center"
			>
				<ChevronLeft className="[&_path]:fill-gray-900" />
			</button>
			<nav
				aria-label="내 활동"
				className="absolute left-1/2 flex -translate-x-1/2 rounded-full bg-gray-50 p-0.5"
			>
				<span
					aria-current="page"
					className="rounded-full bg-[#FFE34F] px-3 py-1 text-body2 font-bold text-gray-900"
				>
					내 커피챗
				</span>
				{/* 모임은 기획이 확정될 때까지 준비 중이에요. */}
				<button
					type="button"
					onClick={() => toast.info('내 모임은 준비 중이에요.')}
					className="cursor-pointer rounded-full px-3 py-1 text-body2 font-medium text-gray-400"
				>
					내 모임
				</button>
			</nav>
			<Link
				href={COFFEE_CHAT_ROUTES.settings}
				aria-label="커피챗 설정"
				className="flex size-8 items-center justify-center text-gray-900"
			>
				<SettingsIcon />
			</Link>
		</header>
	);
};

const RequestsPanel = ({
	coffeeChats,
	direction,
	onSelectDirection,
	onSelectUpcoming,
}: {
	coffeeChats: MyCoffeeChat[];
	direction: MyCoffeeChatDirectionFilter;
	onSelectDirection: (direction: MyCoffeeChatDirectionFilter) => void;
	onSelectUpcoming: (coffeeChatId: number) => void;
}) => {
	const filtered = filterByDirection(coffeeChats, direction);

	return (
		<>
			<fieldset className="flex gap-2 pb-4">
				<legend className="sr-only">주고받은 방향</legend>
				{MY_COFFEE_CHAT_DIRECTION_FILTERS.map((filter) => (
					<Chip
						key={filter}
						selected={filter === direction}
						aria-pressed={filter === direction}
						onClick={() => onSelectDirection(filter)}
					>
						{MY_COFFEE_CHAT_DIRECTION_FILTER_LABELS[filter]}{' '}
						{filterByDirection(coffeeChats, filter).length}
					</Chip>
				))}
			</fieldset>
			{filtered.length > 0 ? (
				<ul className="flex flex-col gap-2">
					{filtered.map((coffeeChat) => (
						<MyCoffeeChatListItem
							key={coffeeChat.coffeeChatId}
							coffeeChat={coffeeChat}
							onSelectUpcoming={onSelectUpcoming}
						/>
					))}
				</ul>
			) : (
				<EmptyState message={EMPTY_DIRECTION_MESSAGES[direction]} />
			)}
		</>
	);
};

const HistoryPanel = ({ overview }: { overview: MyCoffeeChatOverview }) => {
	const [isFailedOpen, setIsFailedOpen] = useState(false);
	const met = overview.history.filter(
		(coffeeChat) => !DIMMED_ROW_STATES.has(getMyCoffeeChatRowState(coffeeChat)),
	);
	const failed = overview.history.filter((coffeeChat) =>
		DIMMED_ROW_STATES.has(getMyCoffeeChatRowState(coffeeChat)),
	);

	if (overview.history.length === 0) {
		return <EmptyState message="아직 끝난 커피챗이 없어요" />;
	}

	return (
		<>
			<dl className="mb-6 flex rounded-xl bg-gray-50 py-4">
				<div className="flex flex-1 flex-col-reverse items-center gap-0.5">
					<dt className="text-caption1 font-medium text-gray-500">만난 커피챗</dt>
					<dd className="text-title2 font-bold text-gray-900">{overview.metCount}번</dd>
				</div>
				<div className="my-1 w-px bg-gray-200" aria-hidden="true" />
				<div className="flex flex-1 flex-col-reverse items-center gap-0.5">
					<dt className="text-caption1 font-medium text-gray-500">작성할 후기</dt>
					<dd className="text-title2 font-bold text-[#5E83FE]">{overview.pendingReviewCount}개</dd>
				</div>
			</dl>
			{groupByMonth(met).map((group) => (
				<section key={group.label} aria-label={group.label} className="mb-6">
					<h3 className="pb-2 text-body2 font-semibold text-gray-500">{group.label}</h3>
					<ul className="flex flex-col gap-2">
						{group.items.map((coffeeChat) => (
							<MyCoffeeChatListItem key={coffeeChat.coffeeChatId} coffeeChat={coffeeChat} />
						))}
					</ul>
				</section>
			))}
			{failed.length > 0 ? (
				<section className="border-t border-gray-100 pt-4">
					<button
						type="button"
						aria-expanded={isFailedOpen}
						aria-controls="my-coffee-chat-failed"
						onClick={() => setIsFailedOpen((isOpen) => !isOpen)}
						className="flex w-full cursor-pointer items-center justify-between text-left"
					>
						<span className="flex flex-col gap-0.5">
							<span className="text-body1 font-bold text-gray-900">
								성사되지 않은 커피챗{' '}
								<span className="font-medium text-gray-400">{failed.length}</span>
							</span>
							<span className="text-caption1 font-medium text-gray-400">
								거절했거나 기한이 지난 신청이에요
							</span>
						</span>
						<ChevronDownSmallIcon
							className={cn('text-gray-500 transition-transform', isFailedOpen && 'rotate-180')}
						/>
					</button>
					{isFailedOpen ? (
						<ul id="my-coffee-chat-failed" className="flex flex-col gap-2 pt-4">
							{failed.map((coffeeChat) => (
								<MyCoffeeChatListItem key={coffeeChat.coffeeChatId} coffeeChat={coffeeChat} />
							))}
						</ul>
					) : null}
				</section>
			) : null}
		</>
	);
};

const EmptyState = ({ message }: { message: string }) => (
	<p className="flex flex-1 items-center justify-center py-16 text-body2 font-medium text-gray-400">
		{message}
	</p>
);

const SettingsIcon = () => (
	<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
		<path
			d="M10.3 3.6c.4-1.5 2.9-1.5 3.3 0a1.7 1.7 0 0 0 2.6 1c1.3-.8 3.1 1 2.3 2.3a1.7 1.7 0 0 0 1 2.6c1.5.4 1.5 2.9 0 3.3a1.7 1.7 0 0 0-1 2.6c.8 1.3-1 3.1-2.3 2.3a1.7 1.7 0 0 0-2.6 1c-.4 1.5-2.9 1.5-3.3 0a1.7 1.7 0 0 0-2.6-1c-1.3.8-3.1-1-2.3-2.3a1.7 1.7 0 0 0-1-2.6c-1.5-.4-1.5-2.9 0-3.3a1.7 1.7 0 0 0 1-2.6c-.8-1.3 1-3.1 2.3-2.3a1.7 1.7 0 0 0 2.6-1Z"
			fill="currentColor"
		/>
		<circle cx="12" cy="12" r="2.8" fill="white" />
	</svg>
);
