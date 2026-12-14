import type { CoffeeChatEventBanner, CoffeeChatHomeSummary } from './coffee-chat-home';

/** 서버 API가 나오기 전까지 커피챗 홈 퍼블리싱에 쓰는 목 데이터예요. */
export const MOCK_COFFEE_CHAT_HOME_SUMMARY: CoffeeChatHomeSummary = {
	hasUnreadNotification: true,
};

export const MOCK_COFFEE_CHAT_EVENT_BANNERS: CoffeeChatEventBanner[] = [
	{
		bannerId: 1,
		label: 'Event',
		title: '첫 커피챗 5팀에게 커피를 쏴요',
		imageUrl: null,
		linkUrl: '/coffee-chat',
	},
];
