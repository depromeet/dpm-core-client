import type { CoffeeChatNotification } from './notification';

/** Storybook · 페이지에서 시간을 고정하려고 쓰는 기준 시각이에요. */
export const MOCK_NOTIFICATION_NOW = '2026-12-10T15:00:00+09:00';

const createMockNotification = (
	notificationId: number,
	overrides: Partial<CoffeeChatNotification> &
		Pick<CoffeeChatNotification, 'kind' | 'title' | 'body' | 'createdAt'>,
): CoffeeChatNotification => ({
	notificationId,
	coffeeChatId: 30 + notificationId,
	partner: { memberId: 1100 + notificationId, name: '최웹', part: 'WEB', teamNumber: 2 },
	direction: 'RECEIVED',
	isRead: true,
	resolution: null,
	nudgeStatus: null,
	hasWrittenReview: false,
	isReviewExpired: false,
	...overrides,
});

export const MOCK_NOTIFICATIONS: CoffeeChatNotification[] = [
	createMockNotification(1, {
		kind: 'REQUEST_RECEIVED',
		title: '최웹님이 커피챗을 신청했어요',
		body: '11/29 (토) 18:30 외 1',
		createdAt: '2026-12-10T14:59:40+09:00',
		isRead: false,
	}),
	createMockNotification(2, {
		kind: 'REQUEST_VIEWED',
		direction: 'SENT',
		title: '이서버님이 커피챗 신청을 확인했어요',
		body: '곧 답이 올 거예요',
		createdAt: '2026-12-10T14:50:00+09:00',
		isRead: false,
		partner: { memberId: 1102, name: '이서버', part: 'SERVER', teamNumber: 6 },
	}),
	createMockNotification(9, {
		kind: 'NO_RESPONSE',
		direction: 'SENT',
		title: '김서버님이 아직 응답이 없어요',
		body: '콕 찔러서 한 번 더 알려볼까요?',
		createdAt: '2026-12-10T13:00:00+09:00',
		nudgeStatus: 'AVAILABLE',
		coffeeChatId: 33,
		partner: { memberId: 1033, name: '김서버', part: 'SERVER', teamNumber: 1 },
	}),
	createMockNotification(10, {
		kind: 'NUDGE_RECEIVED',
		title: '정아이님이 리마인드를 보냈어요',
		body: '커피챗 신청에 답해주세요',
		createdAt: '2026-12-10T12:00:00+09:00',
		isRead: false,
		coffeeChatId: 32,
		partner: { memberId: 1032, name: '정아이', part: 'IOS', teamNumber: 4 },
	}),
	createMockNotification(11, {
		kind: 'COUNTER_PROPOSED',
		direction: 'SENT',
		title: '한아이님이 다른 시간을 제안했어요',
		body: '제안한 시간을 확인해보세요',
		createdAt: '2026-12-10T11:00:00+09:00',
		coffeeChatId: 34,
		partner: { memberId: 1034, name: '한아이', part: 'ANDROID', teamNumber: 5 },
	}),
	createMockNotification(3, {
		kind: 'REVIEW_REQUEST',
		title: '최웹님과의 커피챗은 어땠나요?',
		body: '짧게 후기를 남겨주세요',
		createdAt: '2026-12-10T10:00:00+09:00',
	}),
	createMockNotification(4, {
		kind: 'MEETING_REMINDER',
		title: '내일 18:30에 이서버님과 만나요',
		body: '12/11 (금) 18:30 · 강남역 스타벅스',
		createdAt: '2026-12-09T20:00:00+09:00',
		partner: { memberId: 1104, name: '이서버', part: 'SERVER', teamNumber: 6 },
	}),
	createMockNotification(5, {
		kind: 'CONFIRMED',
		title: '이서버님과 커피챗이 잡혔어요',
		body: '12/11 (금) 18:30 · 강남역 스타벅스',
		createdAt: '2026-12-09T13:00:00+09:00',
		partner: { memberId: 1105, name: '이서버', part: 'SERVER', teamNumber: 6 },
	}),
	createMockNotification(6, {
		kind: 'REQUEST_RECEIVED',
		title: '정아이님이 커피챗을 신청했어요',
		body: '12/3 (목) 19:00 외 1',
		createdAt: '2026-12-07T11:00:00+09:00',
		resolution: 'REJECTED',
		// 지난 커피챗의 거절한 신청(44)과 같은 커피챗이에요.
		coffeeChatId: 44,
		partner: { memberId: 1106, name: '정아이', part: 'IOS', teamNumber: 4 },
	}),
	createMockNotification(7, {
		kind: 'REJECTED',
		direction: 'SENT',
		title: '정아이님과 커피챗이 취소됐어요',
		body: '다른 디퍼에게 신청해볼까요?',
		createdAt: '2026-12-05T09:00:00+09:00',
		partner: { memberId: 1107, name: '정아이', part: 'IOS', teamNumber: 4 },
	}),
	createMockNotification(8, {
		kind: 'REVIEW_REMINDER',
		title: '후기 기한이 하루 남았어요',
		body: '김디자님과의 커피챗 후기를 남겨주세요',
		createdAt: '2026-12-03T10:00:00+09:00',
		hasWrittenReview: true,
		partner: { memberId: 1108, name: '김디자', part: 'DESIGN', teamNumber: 3 },
	}),
	createMockNotification(14, {
		kind: 'REVIEW_REQUEST',
		title: '박서버님과의 커피챗은 어땠나요?',
		body: '짧게 후기를 남겨주세요',
		createdAt: '2026-12-02T12:00:00+09:00',
		isReviewExpired: true,
		// 다른 목 커피챗과 겹치지 않는 번호예요.
		coffeeChatId: 48,
		partner: { memberId: 1114, name: '박서버', part: 'SERVER', teamNumber: 2 },
	}),
	createMockNotification(12, {
		kind: 'RESPONSE_REMINDER',
		title: '최웹님이 답을 기다리고 있어요',
		body: '신청한 지 2일이 지났어요',
		createdAt: '2026-12-02T10:00:00+09:00',
		resolution: 'ACCEPTED',
		partner: { memberId: 1112, name: '최웹', part: 'WEB', teamNumber: 2 },
	}),
	createMockNotification(13, {
		kind: 'CANCELED',
		direction: 'RECEIVED',
		title: '이서버님이 커피챗을 취소했어요',
		body: '다른 커피챗을 찾아볼까요?',
		createdAt: '2026-12-01T09:00:00+09:00',
		partner: { memberId: 1113, name: '이서버', part: 'SERVER', teamNumber: 6 },
	}),
];

/** 콕 찌르기 · 서버 API가 나오기 전까지 목 응답이에요. */
export const mockSendNudge = async (_notificationId: number) => {
	await new Promise((resolve) => setTimeout(resolve, 300));
};
