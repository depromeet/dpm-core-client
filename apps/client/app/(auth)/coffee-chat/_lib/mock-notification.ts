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
	hasWrittenReview: false,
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
];
