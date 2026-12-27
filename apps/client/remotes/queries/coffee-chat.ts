import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { coffeeChat, type CoffeeChatDipperPart, member } from '@dpm-core/api';

import {
	DIPPER_PAGE_SIZE,
	type FetchOpenDippers,
} from '@/app/(auth)/coffee-chat/_lib/coffee-chat-home';
import type { CoffeeChatDipperCard } from '@/app/(auth)/coffee-chat/_lib/dipper-card';
import {
	MOCK_COFFEE_CHAT_EVENT_BANNERS,
	MOCK_COFFEE_CHAT_HOME_SUMMARY,
	mockFetchOpenDippers,
} from '@/app/(auth)/coffee-chat/_lib/mock-coffee-chat-home';
import { getMockDipperCard } from '@/app/(auth)/coffee-chat/_lib/mock-dipper-card';

/**
 * 커피챗 API는 아직 서버에 없어서 기본은 목 응답이에요.
 * 서버가 준비되면 `NEXT_PUBLIC_COFFEE_CHAT_API=live`로 실제 API를 불러요.
 */
export const isCoffeeChatApiLive = process.env.NEXT_PUBLIC_COFFEE_CHAT_API === 'live';

const COFFEE_CHAT_QUERY_KEY = ['coffee-chat'] as const;

export const coffeeChatQueryKeys = {
	all: COFFEE_CHAT_QUERY_KEY,
	homeSummary: () => [...COFFEE_CHAT_QUERY_KEY, 'home-summary'] as const,
	eventBanners: () => [...COFFEE_CHAT_QUERY_KEY, 'event-banners'] as const,
	openDippers: (part: CoffeeChatDipperPart) =>
		[...COFFEE_CHAT_QUERY_KEY, 'open-dippers', part] as const,
	dipperCard: (memberId: number) => [...COFFEE_CHAT_QUERY_KEY, 'dipper-card', memberId] as const,
};

export const fetchOpenDippers: FetchOpenDippers = isCoffeeChatApiLive
	? (params) => coffeeChat.getOpenDippers(params).then((res) => res.data)
	: mockFetchOpenDippers;

export const getCoffeeChatHomeSummaryQuery = queryOptions({
	queryKey: coffeeChatQueryKeys.homeSummary(),
	queryFn: isCoffeeChatApiLive
		? () => coffeeChat.getHomeSummary().then((res) => res.data)
		: () => Promise.resolve(MOCK_COFFEE_CHAT_HOME_SUMMARY),
});

export const getCoffeeChatEventBannersQuery = queryOptions({
	queryKey: coffeeChatQueryKeys.eventBanners(),
	queryFn: isCoffeeChatApiLive
		? () => coffeeChat.getEventBanners().then((res) => res.data)
		: () => Promise.resolve(MOCK_COFFEE_CHAT_EVENT_BANNERS),
	staleTime: 5 * 60 * 1000,
});

/** 열어둔 디퍼 목록 · Storybook에서는 `fetcher`로 목 응답을 넣어요. */
export const getOpenDippersInfiniteQuery = (
	part: CoffeeChatDipperPart,
	fetcher: FetchOpenDippers = fetchOpenDippers,
) =>
	infiniteQueryOptions({
		queryKey: coffeeChatQueryKeys.openDippers(part),
		queryFn: ({ pageParam }) => fetcher({ part, page: pageParam, size: DIPPER_PAGE_SIZE }),
		initialPageParam: 0,
		getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
	});

/** 이름 · 기수 · 팀 · 파트는 디퍼 프로필 카드 API, 나머지는 커피챗 명함 API에서 받아 합쳐요. */
const fetchDipperCard = async (memberId: number): Promise<CoffeeChatDipperCard> => {
	const [profileRes, detailRes] = await Promise.all([
		member.getProfileCard(memberId),
		coffeeChat.getDipperCardDetail(memberId),
	]);
	const profile = profileRes.data;
	return {
		...detailRes.data,
		memberId: profile.memberId,
		name: profile.name,
		part: profile.part,
		cohort: Number(profile.cohort),
		teamNumber: profile.teamNumber,
	};
};

export const getDipperCardQuery = (memberId: number) =>
	queryOptions({
		queryKey: coffeeChatQueryKeys.dipperCard(memberId),
		queryFn: isCoffeeChatApiLive
			? () => fetchDipperCard(memberId)
			: () => Promise.resolve(getMockDipperCard(memberId)),
	});
