import type { BadgeTone } from '@/components/coffee-chat/badge';

import { COFFEE_CHAT_ROUTES, type CoffeeChatPartner } from './coffee-chat-home';

/** 커피챗 알림 종류 (Figma 알림 정책 · 알림 종류) */
export type CoffeeChatNotificationKind =
	| 'REQUEST_RECEIVED'
	| 'REQUEST_SENT'
	| 'REQUEST_VIEWED'
	| 'NO_RESPONSE'
	| 'COUNTER_PROPOSED'
	| 'CONFIRMED'
	| 'REJECTED'
	| 'EXPIRED'
	| 'CANCELED'
	| 'MEETING_REMINDER'
	| 'REVIEW_REQUEST'
	| 'REVIEW_REMINDER';

/** 받은 신청을 처리한 결과 · 처리하면 [응답하기] 대신 글자로 보여줘요. */
export type CoffeeChatRequestResolution = 'ACCEPTED' | 'REJECTED' | 'EXPIRED';

export interface CoffeeChatNotification {
	notificationId: number;
	kind: CoffeeChatNotificationKind;
	coffeeChatId: number;
	partner: CoffeeChatPartner;
	/** 내가 받은 신청에 관한 알림인지, 보낸 신청에 관한 알림인지 */
	direction: 'RECEIVED' | 'SENT';
	/** 서버가 만든 제목 · 보조 문구를 그대로 보여줘요. 푸시와 같은 문구예요. */
	title: string;
	body: string;
	createdAt: string;
	isRead: boolean;
	/** 신청 도착 알림 · 처리했으면 결과, 아니면 null */
	resolution: CoffeeChatRequestResolution | null;
	/** 후기 요청 알림 · 후기를 썼는지 */
	hasWrittenReview: boolean;
}

type NotificationCategory = 'request' | 'result' | 'negative' | 'reminder' | 'review';

const NOTIFICATION_CATEGORIES = {
	REQUEST_RECEIVED: 'request',
	REQUEST_SENT: 'request',
	REQUEST_VIEWED: 'request',
	NO_RESPONSE: 'negative',
	COUNTER_PROPOSED: 'request',
	CONFIRMED: 'result',
	REJECTED: 'negative',
	EXPIRED: 'negative',
	CANCELED: 'negative',
	MEETING_REMINDER: 'reminder',
	REVIEW_REQUEST: 'review',
	REVIEW_REMINDER: 'review',
} as const satisfies Record<CoffeeChatNotificationKind, NotificationCategory>;

/** 종류 배지 · 신청 · 확정 · 리마인드 · 후기 */
export const NOTIFICATION_BADGES = {
	request: { label: '신청', tone: 'info' },
	result: { label: '확정', tone: 'success' },
	negative: { label: '신청', tone: 'danger' },
	reminder: { label: '리마인드', tone: 'warning' },
	review: { label: '후기', tone: 'info' },
} as const satisfies Record<NotificationCategory, { label: string; tone: BadgeTone }>;

export const getNotificationBadge = (kind: CoffeeChatNotificationKind) =>
	NOTIFICATION_BADGES[NOTIFICATION_CATEGORIES[kind]];

/** 알림 줄을 누르면 가는 곳 */
export const getNotificationHref = (notification: CoffeeChatNotification) => {
	switch (notification.kind) {
		case 'REQUEST_RECEIVED':
		case 'COUNTER_PROPOSED':
			return COFFEE_CHAT_ROUTES.request(notification.coffeeChatId);
		case 'REJECTED':
		case 'EXPIRED':
			return COFFEE_CHAT_ROUTES.home;
		case 'MEETING_REMINDER':
			return COFFEE_CHAT_ROUTES.talkMenu(notification.coffeeChatId);
		case 'REVIEW_REQUEST':
		case 'REVIEW_REMINDER':
			return COFFEE_CHAT_ROUTES.review(notification.coffeeChatId);
		default:
			return COFFEE_CHAT_ROUTES.my;
	}
};

const RESOLUTION_LABELS = {
	ACCEPTED: '수락함',
	REJECTED: '거절함',
	EXPIRED: '만료됨',
} as const satisfies Record<CoffeeChatRequestResolution, string>;

export type NotificationTrailing =
	| { kind: 'action'; label: string; href: string }
	| { kind: 'text'; label: string }
	| null;

/** 내가 할 일이 있을 때만 버튼을 두고, 처리했으면 글자로 바꿔요. */
export const getNotificationTrailing = (
	notification: CoffeeChatNotification,
): NotificationTrailing => {
	if (notification.kind === 'REQUEST_RECEIVED') {
		return notification.resolution
			? { kind: 'text', label: RESOLUTION_LABELS[notification.resolution] }
			: {
					kind: 'action',
					label: '응답하기',
					href: COFFEE_CHAT_ROUTES.request(notification.coffeeChatId),
				};
	}
	if (notification.kind === 'REVIEW_REQUEST' || notification.kind === 'REVIEW_REMINDER') {
		return notification.hasWrittenReview
			? { kind: 'text', label: '후기 완료' }
			: {
					kind: 'action',
					label: '후기 작성',
					href: COFFEE_CHAT_ROUTES.review(notification.coffeeChatId),
				};
	}
	return null;
};

export const NOTIFICATION_FILTERS = ['all', 'received', 'sent', 'reminder'] as const;
export type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number];

export const NOTIFICATION_FILTER_LABELS = {
	all: '전체',
	received: '받음',
	sent: '보냄',
	reminder: '리마인드',
} as const satisfies Record<NotificationFilter, string>;

/** 리마인드 칩 · 만남 리마인드와 후기 요청 · 리마인드를 모아요. 받음 · 보냄 칩에서는 빼요. */
const isReminderNotification = (notification: CoffeeChatNotification) =>
	NOTIFICATION_CATEGORIES[notification.kind] === 'reminder' ||
	NOTIFICATION_CATEGORIES[notification.kind] === 'review';

export const filterNotifications = (
	notifications: CoffeeChatNotification[],
	filter: NotificationFilter,
) => {
	switch (filter) {
		case 'all':
			return notifications;
		case 'reminder':
			return notifications.filter(isReminderNotification);
		case 'received':
		case 'sent': {
			const direction = filter === 'received' ? 'RECEIVED' : 'SENT';
			return notifications.filter(
				(notification) =>
					!isReminderNotification(notification) && notification.direction === direction,
			);
		}
	}
};

const kstDateFormat = new Intl.DateTimeFormat('en-CA', {
	timeZone: 'Asia/Seoul',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
});

const toKstDate = (date: Date) => kstDateFormat.format(date);

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** 받은 시각 · 방금 · N분 전 · N시간 전 · 어제 · N일 전 (KST 날짜 기준) */
export const formatNotificationTime = (createdAt: string, now: Date) => {
	const created = new Date(createdAt);
	const elapsed = now.getTime() - created.getTime();
	if (elapsed < MINUTE) return '방금';
	if (toKstDate(created) === toKstDate(now)) {
		return elapsed < HOUR
			? `${Math.floor(elapsed / MINUTE)}분 전`
			: `${Math.floor(elapsed / HOUR)}시간 전`;
	}
	const dayDiff = Math.round((Date.parse(toKstDate(now)) - Date.parse(toKstDate(created))) / DAY);
	return dayDiff <= 1 ? '어제' : `${dayDiff}일 전`;
};

/** 최신순 목록을 오늘 · 이전으로 나눠요. */
export const groupNotificationsByDay = (notifications: CoffeeChatNotification[], now: Date) => {
	const today = toKstDate(now);
	const sorted = notifications.toSorted(
		(a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
	);
	return {
		today: sorted.filter((notification) => toKstDate(new Date(notification.createdAt)) === today),
		earlier: sorted.filter((notification) => toKstDate(new Date(notification.createdAt)) !== today),
	};
};
