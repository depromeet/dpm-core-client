import type {
	CoffeeChatEventBanner,
	CoffeeChatHomeSummary,
	UpcomingCoffeeChat,
} from './coffee-chat-home';

/** 서버 API가 나오기 전까지 커피챗 홈 퍼블리싱에 쓰는 목 데이터예요. */
export const MOCK_UPCOMING_COFFEE_CHATS: UpcomingCoffeeChat[] = [
	{
		coffeeChatId: 11,
		scheduledAt: '2026-12-12T18:30:00+09:00',
		dDay: 1,
		place: '세션 장소 앞 카페',
		partner: { memberId: 101, name: '김디자', part: 'DESIGN', teamNumber: 3 },
		openChatUrl: 'https://open.kakao.com/o/coffee-chat-sample',
	},
	{
		coffeeChatId: 12,
		scheduledAt: '2026-12-16T19:00:00+09:00',
		dDay: 5,
		place: '강남역 2번 출구 근처 카페',
		partner: { memberId: 102, name: '이서버', part: 'SERVER', teamNumber: 5 },
		openChatUrl: null,
	},
];

export const MOCK_COFFEE_CHAT_HOME_SUMMARY: CoffeeChatHomeSummary = {
	hasUnreadNotification: true,
	heroCard: { case: 'UPCOMING', coffeeChats: MOCK_UPCOMING_COFFEE_CHATS },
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
