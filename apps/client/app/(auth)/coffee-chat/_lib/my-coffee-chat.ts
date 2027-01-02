import {
	COFFEE_CHAT_ROUTES,
	type CoffeeChatPartner,
	type UpcomingCoffeeChat,
} from './coffee-chat-home';

export const MY_COFFEE_CHAT_TABS = ['requests', 'history'] as const;
export type MyCoffeeChatTab = (typeof MY_COFFEE_CHAT_TABS)[number];

export const MY_COFFEE_CHAT_TAB_LABELS = {
	requests: '커피챗 신청',
	history: '커피챗 히스토리',
} as const satisfies Record<MyCoffeeChatTab, string>;

export const MY_COFFEE_CHAT_DIRECTION_FILTERS = ['all', 'received', 'sent'] as const;
export type MyCoffeeChatDirectionFilter = (typeof MY_COFFEE_CHAT_DIRECTION_FILTERS)[number];

export const MY_COFFEE_CHAT_DIRECTION_FILTER_LABELS = {
	all: '전체',
	received: '받음',
	sent: '보냄',
} as const satisfies Record<MyCoffeeChatDirectionFilter, string>;

export type MyCoffeeChatDirection = 'RECEIVED' | 'SENT';

/**
 * 커피챗 상태 7개 중 내 커피챗 목록에 나오는 상태예요.
 * 신청자가 취소한 커피챗(CANCELED)은 목록에 내려주지 않는다고 가정해요.
 */
export type MyCoffeeChatStatus =
	| 'PENDING'
	| 'COUNTER_PROPOSED'
	| 'CONFIRMED'
	| 'COMPLETED'
	| 'REJECTED'
	| 'EXPIRED';

export interface MyCoffeeChat {
	coffeeChatId: number;
	direction: MyCoffeeChatDirection;
	status: MyCoffeeChatStatus;
	partner: CoffeeChatPartner;
	/** 확정 일시, 확정 전이면 첫 번째 제안 일시 (ISO 8601) */
	scheduledAt: string;
	/** 같이 제안한 다른 일시 개수 · `외 1`로 보여줘요. */
	otherProposalCount: number;
	/** 아직 열어보지 않은 변화가 있으면 심볼에 빨간 점을 찍어요. */
	isUnread: boolean;
	/** 응답 기한이 임박하면 서버가 `2시간 남음` 같은 문구를 내려줘요. 아니면 null이에요. */
	responseDueLabel: string | null;
	/** 확정된 커피챗까지 남은 날 (KST, 0이면 오늘) */
	dDay: number | null;
	/** 만남 완료 뒤 후기를 썼는지 */
	hasWrittenReview: boolean;
}

/**
 * 목록 한 줄의 모습이에요. 상태 × 방향을 한 곳에서 이 값으로 바꿔 배지 · 버튼을 정해요.
 * (Figma 내 커피챗 리스트 케이스 1~13)
 */
export type MyCoffeeChatRowState =
	| 'RESPONSE_NEEDED'
	| 'RESPONSE_DUE_SOON'
	| 'WAITING_RESPONSE'
	| 'COUNTER_RECEIVED'
	| 'COUNTER_SENT'
	| 'CONFIRMED'
	| 'TODAY'
	| 'REVIEW_NEEDED'
	| 'REVIEW_WRITTEN'
	| 'REJECTED_BY_ME'
	| 'REJECTED_BY_PARTNER'
	| 'EXPIRED_BY_ME'
	| 'EXPIRED_BY_PARTNER';

export const getMyCoffeeChatRowState = (coffeeChat: MyCoffeeChat): MyCoffeeChatRowState => {
	const isReceived = coffeeChat.direction === 'RECEIVED';

	switch (coffeeChat.status) {
		case 'PENDING':
			if (!isReceived) return 'WAITING_RESPONSE';
			return coffeeChat.responseDueLabel ? 'RESPONSE_DUE_SOON' : 'RESPONSE_NEEDED';
		// 다른 시간 제안은 받은 사람만 할 수 있어요.
		case 'COUNTER_PROPOSED':
			return isReceived ? 'COUNTER_SENT' : 'COUNTER_RECEIVED';
		case 'CONFIRMED':
			return coffeeChat.dDay === 0 ? 'TODAY' : 'CONFIRMED';
		case 'COMPLETED':
			return coffeeChat.hasWrittenReview ? 'REVIEW_WRITTEN' : 'REVIEW_NEEDED';
		case 'REJECTED':
			return isReceived ? 'REJECTED_BY_ME' : 'REJECTED_BY_PARTNER';
		case 'EXPIRED':
			return isReceived ? 'EXPIRED_BY_ME' : 'EXPIRED_BY_PARTNER';
	}
};

export type MyCoffeeChatRowTrailing =
	| { kind: 'action'; label: string; action: 'respond' | 'checkCounter' | 'writeReview' }
	| { kind: 'text'; label: string; tone: 'muted' | 'accent'; hasChevron?: boolean };

export const MY_COFFEE_CHAT_ROW_TRAILINGS = {
	RESPONSE_NEEDED: { kind: 'action', label: '응답하기', action: 'respond' },
	RESPONSE_DUE_SOON: { kind: 'action', label: '응답하기', action: 'respond' },
	WAITING_RESPONSE: { kind: 'text', label: '응답 대기', tone: 'muted' },
	COUNTER_RECEIVED: { kind: 'action', label: '확인하기', action: 'checkCounter' },
	COUNTER_SENT: { kind: 'text', label: '응답 대기', tone: 'muted' },
	// 확정 · 당일은 D-day를 덧붙여서 따로 그려요.
	CONFIRMED: { kind: 'text', label: '', tone: 'accent' },
	TODAY: { kind: 'text', label: '오늘', tone: 'accent' },
	REVIEW_NEEDED: { kind: 'action', label: '후기 작성', action: 'writeReview' },
	REVIEW_WRITTEN: { kind: 'text', label: '완료', tone: 'muted', hasChevron: true },
	REJECTED_BY_ME: { kind: 'text', label: '거절', tone: 'muted' },
	REJECTED_BY_PARTNER: { kind: 'text', label: '거절', tone: 'muted' },
	EXPIRED_BY_ME: { kind: 'text', label: '응답 없음', tone: 'muted' },
	EXPIRED_BY_PARTNER: { kind: 'text', label: '응답 없음', tone: 'muted' },
} as const satisfies Record<MyCoffeeChatRowState, MyCoffeeChatRowTrailing>;

/** 성사되지 않은 커피챗이라 흐리게 보여주는 상태예요. */
export const DIMMED_ROW_STATES: ReadonlySet<MyCoffeeChatRowState> = new Set([
	'REJECTED_BY_ME',
	'REJECTED_BY_PARTNER',
	'EXPIRED_BY_ME',
	'EXPIRED_BY_PARTNER',
]);

/** 신청 탭에 나오는 진행 중 상태 */
const REQUEST_STATUSES: ReadonlySet<MyCoffeeChatStatus> = new Set([
	'PENDING',
	'COUNTER_PROPOSED',
	'CONFIRMED',
]);

export const isRequestTabCoffeeChat = (coffeeChat: MyCoffeeChat) =>
	REQUEST_STATUSES.has(coffeeChat.status);

export const filterByDirection = (
	coffeeChats: MyCoffeeChat[],
	filter: MyCoffeeChatDirectionFilter,
) => {
	if (filter === 'all') return coffeeChats;
	const direction = filter === 'received' ? 'RECEIVED' : 'SENT';
	return coffeeChats.filter((coffeeChat) => coffeeChat.direction === direction);
};

export interface MyCoffeeChatOverview {
	upcoming: UpcomingCoffeeChat[];
	/** 신청 탭 · 진행 중인 커피챗 */
	requests: MyCoffeeChat[];
	/** 히스토리 탭 · 끝난 커피챗 */
	history: MyCoffeeChat[];
	metCount: number;
	pendingReviewCount: number;
}

const monthFormat = new Intl.DateTimeFormat('ko-KR', {
	timeZone: 'Asia/Seoul',
	year: 'numeric',
	month: 'numeric',
});

/** 히스토리 탭 · 만난 커피챗을 `2026년 12월` 단위로 묶어요. 서버가 준 순서를 그대로 지켜요. */
export const groupByMonth = (coffeeChats: MyCoffeeChat[]) => {
	const groups = new Map<string, MyCoffeeChat[]>();
	for (const coffeeChat of coffeeChats) {
		const parts = Object.fromEntries(
			monthFormat
				.formatToParts(new Date(coffeeChat.scheduledAt))
				.map(({ type, value }) => [type, value]),
		);
		const label = `${parts.year}년 ${parts.month}월`;
		groups.set(label, [...(groups.get(label) ?? []), coffeeChat]);
	}
	return [...groups].map(([label, items]) => ({ label, items }));
};

const shortDateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
	timeZone: 'Asia/Seoul',
	month: 'numeric',
	day: 'numeric',
	weekday: 'short',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
});

/** 목록 일시 · `11/29 (토) 18:30 외 1` */
export const formatMyCoffeeChatSchedule = (coffeeChat: MyCoffeeChat) => {
	const parts = Object.fromEntries(
		shortDateTimeFormat
			.formatToParts(new Date(coffeeChat.scheduledAt))
			.map(({ type, value }) => [type, value]),
	);
	const base = `${parts.month}/${parts.day} (${parts.weekday}) ${parts.hour}:${parts.minute}`;
	return coffeeChat.otherProposalCount > 0 ? `${base} 외 ${coffeeChat.otherProposalCount}` : base;
};

/** 칩을 골랐는데 해당하는 신청이 없을 때 문구 */
export const EMPTY_DIRECTION_MESSAGES = {
	all: '진행 중인 커피챗이 없어요',
	received: '받은 신청이 없어요',
	sent: '보낸 신청이 없어요',
} as const satisfies Record<MyCoffeeChatDirectionFilter, string>;

/** 신청 · 지난 커피챗 · 예정된 커피챗이 하나도 없으면 빈 화면을 보여줘요. */
export const isMyCoffeeChatEmpty = (overview: MyCoffeeChatOverview) =>
	overview.upcoming.length === 0 && overview.requests.length === 0 && overview.history.length === 0;

/**
 * 줄을 눌렀을 때 가는 곳이에요. 오른쪽 버튼은 따로 동작해요.
 * - 확정 · 당일: 위쪽 예정된 커피챗 카드로 옮겨요.
 * - 만난 커피챗(후기 전 · 후기 씀): 커피챗 상세로 가요.
 * - 그 밖의 상태는 줄 전체에 이동이 없어요.
 */
export type MyCoffeeChatRowLink = { kind: 'upcoming' } | { kind: 'detail'; href: string } | null;

export const getMyCoffeeChatRowLink = (
	coffeeChat: MyCoffeeChat,
	state: MyCoffeeChatRowState,
): MyCoffeeChatRowLink => {
	switch (state) {
		case 'CONFIRMED':
		case 'TODAY':
			return { kind: 'upcoming' };
		case 'REVIEW_NEEDED':
		case 'REVIEW_WRITTEN':
			return { kind: 'detail', href: COFFEE_CHAT_ROUTES.historyDetail(coffeeChat.coffeeChatId) };
		default:
			return null;
	}
};

export const parseMyCoffeeChatTab = (value: string | undefined): MyCoffeeChatTab =>
	value === 'history' ? 'history' : 'requests';

export const parseDirectionFilter = (value: string | undefined): MyCoffeeChatDirectionFilter =>
	value === 'received' || value === 'sent' ? value : 'all';
