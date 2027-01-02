import type { UpcomingCoffeeChat } from './coffee-chat-home';
import type { MyCoffeeChat, MyCoffeeChatOverview } from './my-coffee-chat';

const createMockMyCoffeeChat = (
	coffeeChatId: number,
	overrides: Partial<MyCoffeeChat> & Pick<MyCoffeeChat, 'direction' | 'status'>,
): MyCoffeeChat => ({
	coffeeChatId,
	partner: { memberId: 1000 + coffeeChatId, name: '김디자', part: 'DESIGN', teamNumber: 3 },
	scheduledAt: '2026-11-29T18:30:00+09:00',
	otherProposalCount: 1,
	isUnread: false,
	responseDueLabel: null,
	dDay: null,
	hasWrittenReview: false,
	...overrides,
});

/** 신청 탭 · Figma 리스트 케이스 1~7 */
export const MOCK_MY_COFFEE_CHAT_REQUESTS: MyCoffeeChat[] = [
	createMockMyCoffeeChat(31, {
		direction: 'RECEIVED',
		status: 'PENDING',
		isUnread: true,
		partner: { memberId: 1031, name: '최웹', part: 'WEB', teamNumber: 2 },
	}),
	createMockMyCoffeeChat(32, {
		direction: 'RECEIVED',
		status: 'PENDING',
		isUnread: true,
		responseDueLabel: '2시간 남음',
		partner: { memberId: 1032, name: '정아이', part: 'IOS', teamNumber: 4 },
	}),
	createMockMyCoffeeChat(33, {
		direction: 'SENT',
		status: 'PENDING',
		partner: { memberId: 1033, name: '김서버', part: 'SERVER', teamNumber: 1 },
	}),
	createMockMyCoffeeChat(34, {
		direction: 'SENT',
		status: 'COUNTER_PROPOSED',
		isUnread: true,
		partner: { memberId: 1034, name: '한아이', part: 'ANDROID', teamNumber: 5 },
	}),
	createMockMyCoffeeChat(35, {
		direction: 'RECEIVED',
		status: 'COUNTER_PROPOSED',
		scheduledAt: '2026-11-30T15:00:00+09:00',
		partner: { memberId: 1035, name: '이서버', part: 'SERVER', teamNumber: 6 },
	}),
	createMockMyCoffeeChat(36, {
		direction: 'RECEIVED',
		status: 'CONFIRMED',
		otherProposalCount: 0,
		scheduledAt: '2026-12-02T18:30:00+09:00',
		dDay: 3,
		partner: { memberId: 1036, name: '박서버', part: 'SERVER', teamNumber: 2 },
	}),
	createMockMyCoffeeChat(37, {
		direction: 'SENT',
		status: 'CONFIRMED',
		otherProposalCount: 0,
		dDay: 0,
		isUnread: true,
	}),
];

/** 히스토리 탭 · Figma 리스트 케이스 8~13 */
export const MOCK_MY_COFFEE_CHAT_HISTORY: MyCoffeeChat[] = [
	createMockMyCoffeeChat(41, {
		direction: 'RECEIVED',
		status: 'COMPLETED',
		otherProposalCount: 0,
		scheduledAt: '2026-12-05T18:30:00+09:00',
		partner: { memberId: 1041, name: '최웹', part: 'WEB', teamNumber: 2 },
	}),
	createMockMyCoffeeChat(42, {
		direction: 'SENT',
		status: 'COMPLETED',
		otherProposalCount: 0,
		hasWrittenReview: true,
		scheduledAt: '2026-12-02T19:00:00+09:00',
	}),
	createMockMyCoffeeChat(43, {
		direction: 'SENT',
		status: 'COMPLETED',
		otherProposalCount: 0,
		hasWrittenReview: true,
		scheduledAt: '2026-11-22T12:00:00+09:00',
		partner: { memberId: 1043, name: '이서버', part: 'SERVER', teamNumber: 6 },
	}),
	createMockMyCoffeeChat(44, {
		direction: 'RECEIVED',
		status: 'REJECTED',
		partner: { memberId: 1044, name: '정아이', part: 'IOS', teamNumber: 4 },
	}),
	createMockMyCoffeeChat(45, { direction: 'SENT', status: 'REJECTED' }),
	createMockMyCoffeeChat(46, {
		direction: 'RECEIVED',
		status: 'EXPIRED',
		partner: { memberId: 1046, name: '한아이', part: 'ANDROID', teamNumber: 5 },
	}),
	createMockMyCoffeeChat(47, { direction: 'SENT', status: 'EXPIRED' }),
];

/** 신청 탭의 확정 · 당일 커피챗을 예정된 커피챗 카드로도 보여줘요. 가까운 순이에요. */
const MOCK_MY_UPCOMING_COFFEE_CHATS: UpcomingCoffeeChat[] = MOCK_MY_COFFEE_CHAT_REQUESTS.filter(
	(coffeeChat) => coffeeChat.status === 'CONFIRMED',
)
	.map((coffeeChat) => ({
		coffeeChatId: coffeeChat.coffeeChatId,
		scheduledAt: coffeeChat.scheduledAt,
		dDay: coffeeChat.dDay ?? 0,
		place: '세션 장소 앞 카페',
		partner: coffeeChat.partner,
		openChatUrl: null,
	}))
	.toSorted((a, b) => a.dDay - b.dDay);

export const MOCK_MY_COFFEE_CHAT_OVERVIEW: MyCoffeeChatOverview = {
	upcoming: MOCK_MY_UPCOMING_COFFEE_CHATS,
	requests: MOCK_MY_COFFEE_CHAT_REQUESTS,
	history: MOCK_MY_COFFEE_CHAT_HISTORY,
	metCount: 3,
	pendingReviewCount: 1,
};

export const MOCK_EMPTY_MY_COFFEE_CHAT_OVERVIEW: MyCoffeeChatOverview = {
	upcoming: [],
	requests: [],
	history: [],
	metCount: 0,
	pendingReviewCount: 0,
};
