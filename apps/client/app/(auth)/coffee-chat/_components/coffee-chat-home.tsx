'use client';

import { useQuery } from '@tanstack/react-query';

import {
	getCoffeeChatEventBannersQuery,
	getCoffeeChatOverviewQuery,
} from '@/remotes/queries/coffee-chat';

import { getMockHomeSummary } from '../_lib/mock-response-flow';
import { CoffeeChatScreen } from './coffee-chat-screen';

/**
 * 커피챗 홈 컨테이너 · 홈 요약과 배너를 불러와 화면에 넘겨요. 디퍼 목록은 섹션이 직접 불러와요.
 * 홈 요약 API가 나오기 전까지는 내 커피챗 목록으로 상단 카드를 정해요.
 */
export const CoffeeChatHome = () => {
	const summaryQuery = useQuery(getCoffeeChatOverviewQuery);
	const bannersQuery = useQuery(getCoffeeChatEventBannersQuery);

	return (
		<CoffeeChatScreen
			summary={getMockHomeSummary(summaryQuery.data)}
			isSummaryError={summaryQuery.isError}
			// 배너는 실패하면 영역을 숨겨요.
			banners={bannersQuery.data ?? []}
		/>
	);
};
