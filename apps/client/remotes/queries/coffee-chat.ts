import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import type { CoffeeChatDipperPart } from '@dpm-core/api';

import {
	DIPPER_PAGE_SIZE,
	type FetchOpenDippers,
} from '@/app/(auth)/coffee-chat/_lib/coffee-chat-home';
import { getMockHistoryDetail } from '@/app/(auth)/coffee-chat/_lib/mock-coffee-chat-history';
import {
	MOCK_COFFEE_CHAT_EVENT_BANNERS,
	mockFetchOpenDippers,
} from '@/app/(auth)/coffee-chat/_lib/mock-coffee-chat-home';
import { getMockDipperCard } from '@/app/(auth)/coffee-chat/_lib/mock-dipper-card';
import { MOCK_RECEIVED_OVERVIEW } from '@/app/(auth)/coffee-chat/_lib/mock-response-flow';

/**
 * 커피챗 API는 아직 서버에 없어서 목 응답을 돌려줘요.
 * 서버 API가 나오면 `@dpm-core/api`에 remote를 추가하고 queryFn만 바꿔요.
 */

const COFFEE_CHAT_QUERY_KEY = ['coffee-chat'] as const;

export const coffeeChatQueryKeys = {
	all: COFFEE_CHAT_QUERY_KEY,
	overview: () => [...COFFEE_CHAT_QUERY_KEY, 'overview'] as const,
	eventBanners: () => [...COFFEE_CHAT_QUERY_KEY, 'event-banners'] as const,
	openDippers: (part: CoffeeChatDipperPart) =>
		[...COFFEE_CHAT_QUERY_KEY, 'open-dippers', part] as const,
	historyDetail: (coffeeChatId: number) =>
		[...COFFEE_CHAT_QUERY_KEY, 'history-detail', coffeeChatId] as const,
	dipperCard: (memberId: number) => [...COFFEE_CHAT_QUERY_KEY, 'dipper-card', memberId] as const,
};

export const fetchOpenDippers: FetchOpenDippers = mockFetchOpenDippers;

/**
 * 내 커피챗 목록 · 홈 상단 카드 · 받은 신청이 함께 보는 데이터예요.
 * 서버가 없어서 목 데이터를 캐시에만 두고, 받은 신청에 응답하면 캐시를 고쳐 화면끼리 맞춰요.
 */
export const getCoffeeChatOverviewQuery = queryOptions({
	queryKey: coffeeChatQueryKeys.overview(),
	queryFn: () => Promise.resolve(MOCK_RECEIVED_OVERVIEW),
	initialData: MOCK_RECEIVED_OVERVIEW,
	// 목 데이터라 다시 불러오지 않고, 화면을 떠나도 응답한 결과를 지우지 않아요.
	staleTime: Infinity,
	gcTime: Infinity,
});

export const getCoffeeChatEventBannersQuery = queryOptions({
	queryKey: coffeeChatQueryKeys.eventBanners(),
	queryFn: () => Promise.resolve(MOCK_COFFEE_CHAT_EVENT_BANNERS),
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

/**
 * 디퍼 명함 · 이름 · 기수 · 팀 · 파트는 이미 있는 디퍼 프로필 카드 API(`member.getProfileCard`)로,
 * 나머지 커피챗 정보는 서버 API가 나오면 그 응답과 합쳐요. 지금은 목 응답이에요.
 */
export const getDipperCardQuery = (memberId: number) =>
	queryOptions({
		queryKey: coffeeChatQueryKeys.dipperCard(memberId),
		queryFn: () => Promise.resolve(getMockDipperCard(memberId)),
	});

/** 지난 커피챗 상세 · 서버 API가 나오기 전까지 목 응답이에요. 없는 커피챗이면 null이에요. */
export const getCoffeeChatHistoryDetailQuery = (coffeeChatId: number) =>
	queryOptions({
		queryKey: coffeeChatQueryKeys.historyDetail(coffeeChatId),
		queryFn: () => Promise.resolve(getMockHistoryDetail(coffeeChatId)),
		// 목 데이터라 다시 불러오지 않아요. 후기를 남기면 캐시를 고쳐 상세에 바로 보여줘요.
		staleTime: Infinity,
	});
