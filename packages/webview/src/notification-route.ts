const announcementTypes = new Set([
	'ANNOUNCEMENT_NEW',
	'ANNOUNCEMENT_REMIND',
	'ASSIGNMENT_NEW',
	'ASSIGNMENT_SUBMIT_REQUEST',
	'ASSIGNMENT_SUBMIT_REQUEST_TO_MEMBERS',
	'ASSIGNMENT_DUE_24H',
	'ASSIGNMENT_DUE_12H',
	'ASSIGNMENT_DUE_1H',
]);

/**
 * 커피챗 알림 종류 (Figma SEC-05-F01 푸시 10종 · 알림 정책 알림 종류)
 * 서버에 커피챗 푸시 명세가 아직 없어서 푸시 타입은 `COFFEE_CHAT_` + 종류 이름으로 가정해요.
 * 서버 명세가 나오면 이름만 맞추면 돼요.
 */
export const coffeeChatNotificationKinds = [
	'REQUEST_RECEIVED',
	'RESPONSE_DUE_SOON',
	'NUDGE_RECEIVED',
	'RESPONSE_REMINDER',
	'COUNTER_PROPOSED',
	'REQUEST_SENT',
	'REQUEST_VIEWED',
	'NO_RESPONSE',
	'CONFIRMED',
	'REJECTED',
	'EXPIRED',
	'CANCELED',
	'MEETING_REMINDER',
	'MEETING_TODAY',
	'REVIEW_REQUEST',
	'REVIEW_REMINDER',
] as const;
export type CoffeeChatNotificationKind = (typeof coffeeChatNotificationKinds)[number];

const COFFEE_CHAT_PUSH_TYPE_PREFIX = 'COFFEE_CHAT_';

const isCoffeeChatNotificationKind = (value: string): value is CoffeeChatNotificationKind =>
	(coffeeChatNotificationKinds as readonly string[]).includes(value);

/**
 * 커피챗 알림을 눌렀을 때 가는 곳 · 푸시와 앱 안 알림 목록이 같은 표를 써요.
 * (Figma 알림 정책 · 알림 종류의 ‘누르면’)
 */
export function getCoffeeChatNotificationHref(
	kind: CoffeeChatNotificationKind,
	coffeeChatId: number,
): string {
	switch (kind) {
		case 'REQUEST_RECEIVED':
		case 'RESPONSE_DUE_SOON':
		case 'NUDGE_RECEIVED':
		case 'RESPONSE_REMINDER':
		case 'COUNTER_PROPOSED':
			return `/coffee-chat/requests/${coffeeChatId}`;
		case 'REQUEST_SENT':
		case 'REQUEST_VIEWED':
		case 'NO_RESPONSE':
		case 'CONFIRMED':
			return '/coffee-chat/my';
		case 'REJECTED':
		case 'EXPIRED':
			return '/coffee-chat';
		case 'CANCELED':
			return '/coffee-chat/my?tab=history';
		case 'MEETING_REMINDER':
		case 'MEETING_TODAY':
			return `/coffee-chat/${coffeeChatId}/talk-menu`;
		case 'REVIEW_REQUEST':
		case 'REVIEW_REMINDER':
			return `/coffee-chat/${coffeeChatId}/review`;
	}
}

function toId(value: unknown): number | null {
	const id = typeof value === 'string' ? Number(value) : value;
	return typeof id === 'number' && Number.isSafeInteger(id) && id > 0 ? id : null;
}

type NotificationDestination =
	| { kind: 'web'; href: string }
	| { kind: 'rollingPaperHome'; href: '/' }
	| { kind: 'stack'; stack: 'rollingPaper'; params: { rollingPaperId: number } };

export function getNotificationDestination(
	data: Record<string, unknown> | null | undefined,
): NotificationDestination | null {
	const type = data?.type;
	if (typeof type !== 'string') {
		return null;
	}

	if (type.startsWith(COFFEE_CHAT_PUSH_TYPE_PREFIX)) {
		const kind = type.slice(COFFEE_CHAT_PUSH_TYPE_PREFIX.length);
		const coffeeChatId = toId(data?.coffeeChatId);
		if (!isCoffeeChatNotificationKind(kind) || coffeeChatId === null) return null;
		return { kind: 'web', href: getCoffeeChatNotificationHref(kind, coffeeChatId) };
	}

	if (announcementTypes.has(type)) {
		const id = toId(data?.announcementId);
		return id === null ? null : { kind: 'web', href: `/announcement/${id}` };
	}

	switch (type) {
		case 'ROLLING_PAPER_TEAM_NUDGE':
			return { kind: 'rollingPaperHome', href: '/' };
		case 'ROLLING_PAPER_RECEIVED':
		case 'ROLLING_PAPER_REPLIED': {
			const rawId = data?.rollingPaperId;
			if (typeof rawId === 'string' && !/^[1-9]\d*$/.test(rawId)) {
				return null;
			}

			const rollingPaperId = toId(rawId);
			return rollingPaperId === null
				? null
				: { kind: 'stack', stack: 'rollingPaper', params: { rollingPaperId } };
		}
		case 'SESSION_DAY_BEFORE': {
			const id = toId(data?.sessionId);
			return id === null ? null : { kind: 'web', href: `/session/${id}` };
		}
		case 'SESSION_FEEDBACK_OPENED': {
			const id = toId(data?.sessionId);
			return id === null ? null : { kind: 'web', href: `/session/${id}/feedback` };
		}
		case 'ATTENDANCE_STARTED':
			return { kind: 'web', href: '/' };
		default:
			return null;
	}
}
