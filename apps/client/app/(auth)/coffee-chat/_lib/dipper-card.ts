import type { Part } from '@dpm-core/api';

/**
 * 디퍼 명함 화면이 그리는 데이터 모양이에요.
 * 서버 API가 나오기 전까지 퍼블리싱용으로 쓰고, 연동할 때 `@dpm-core/api` 타입으로 옮겨요.
 */

export const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const WEEKDAY_LABELS = {
	MON: '월',
	TUE: '화',
	WED: '수',
	THU: '목',
	FRI: '금',
	SAT: '토',
	SUN: '일',
} as const satisfies Record<Weekday, string>;

/** 후기에서 고르는 키워드예요. 서버에는 코드값으로 보내고 라벨은 화면에서 그려요. */
export const COFFEE_CHAT_REVIEW_KEYWORDS = [
	'EXPLAINS_WELL',
	'ON_TIME',
	'WANT_TO_MEET_AGAIN',
	'LISTENS_WELL',
	'HELPFUL_INDUSTRY_TALK',
] as const;
export type CoffeeChatReviewKeyword = (typeof COFFEE_CHAT_REVIEW_KEYWORDS)[number];

export const COFFEE_CHAT_REVIEW_KEYWORD_LABELS = {
	EXPLAINS_WELL: '설명을 잘해줘요',
	ON_TIME: '시간 약속을 잘 지켜요',
	WANT_TO_MEET_AGAIN: '다시 만나고 싶어요',
	LISTENS_WELL: '질문을 잘 들어줘요',
	HELPFUL_INDUSTRY_TALK: '현업 이야기가 유익했어요',
} as const satisfies Record<CoffeeChatReviewKeyword, string>;

export interface CoffeeChatAvailableTime {
	days: Weekday[];
	/** KST `HH:mm` */
	startTime: string;
	endTime: string;
	/** 예) 세션 끝나고 */
	memo: string | null;
}

export interface CoffeeChatKeywordStat {
	keyword: CoffeeChatReviewKeyword;
	/** 이 키워드를 고른 후기 비율 (0–100) */
	percent: number;
}

/** 커피챗을 한 적이 있는 디퍼만 내려줘요. 없으면 명함에 첫 커피챗 안내를 보여줘요. */
export interface CoffeeChatDipperHistory {
	/** 또 만나고 싶어요 = ‘다시 만나고 싶어요’를 고른 후기 / 전체 후기 */
	revisit: { percent: number; count: number; total: number };
	/** 매칭률 = 응답 기한 안에 답한 신청 / 받은 신청 */
	matching: { percent: number; averageResponseMinutes: number | null };
	/** 후기가 적으면 서버가 요약을 만들지 않아요. 없으면 영역을 숨겨요. */
	reviewSummary: { text: string; reviewCount: number } | null;
	keywords: { reviewerCount: number; stats: CoffeeChatKeywordStat[] };
}

export interface CoffeeChatDipperCard {
	memberId: number;
	name: string;
	part: Part;
	cohort: number;
	teamNumber: number;
	/** 회사 인증을 하지 않았으면 비어 있어요. */
	company: string | null;
	/** 마이페이지에 연결한 링크. 연결하지 않은 링크는 내려오지 않아요. */
	links: string[];
	introduction: string | null;
	interests: string[];
	availableTimes: CoffeeChatAvailableTime[];
	history: CoffeeChatDipperHistory | null;
	apply: CoffeeChatApplyAvailability;
}

/**
 * 하단 CTA로 신청할 수 있는지 서버가 판단해서 내려줘요. 신청을 만들 때 서버가 같은 조건을 다시 검사해요.
 * - SENT_LIMIT: 보낸 신청 3건이 응답을 기다리는 중
 * - WAITING_RESPONSE: 이 상대에게 보낸 신청이 응답을 기다리는 중
 * - REAPPLY_LOCKED: 이 상대에게 거절 · 만료된 지 7일이 지나지 않음
 * 비활성 사유 문구(message)는 서버 값을 그대로 보여줘요.
 */
export type CoffeeChatApplyAvailability =
	| { status: 'AVAILABLE' }
	| {
			status: 'UNAVAILABLE';
			reason: 'SENT_LIMIT' | 'WAITING_RESPONSE' | 'REAPPLY_LOCKED';
			message: string;
	  }
	/** CLOSED: 상대가 열어두기를 끔 · MINE: 내 명함 */
	| { status: 'HIDDEN'; reason: 'CLOSED' | 'MINE' };

/** 명함으로 들어온 곳. 커피챗 탭이 아니면 롤링페이퍼 쓰기 버튼도 함께 보여줘요. */
export const DIPPER_CARD_SOURCES = ['coffee-chat', 'rolling-paper'] as const;
export type DipperCardSource = (typeof DIPPER_CARD_SOURCES)[number];

/** 내 명함이면 아무 버튼도, 상대가 커피챗을 닫았으면 신청 버튼을 보여주지 않아요. */
export const getDipperCardCtaButtons = (
	source: DipperCardSource,
	apply: CoffeeChatApplyAvailability,
) => {
	const isMine = apply.status === 'HIDDEN' && apply.reason === 'MINE';
	return {
		showRollingPaper: !isMine && source !== 'coffee-chat',
		showApply: apply.status !== 'HIDDEN',
	};
};

export const parseDipperCardSource = (value: string | string[] | undefined): DipperCardSource =>
	value === 'coffee-chat' ? 'coffee-chat' : 'rolling-paper';

/** 로고로 보여주는 서비스예요. 그 밖의 링크는 사이트 파비콘으로 보여줘요. */
export const KNOWN_LINK_SERVICES = ['GITHUB', 'LINKEDIN', 'BEHANCE', 'VELOG'] as const;
export type KnownLinkService = (typeof KNOWN_LINK_SERVICES)[number];

export const KNOWN_LINK_SERVICE_LABELS = {
	GITHUB: 'GitHub',
	LINKEDIN: 'LinkedIn',
	BEHANCE: 'Behance',
	VELOG: 'velog',
} as const satisfies Record<KnownLinkService, string>;

const KNOWN_LINK_SERVICE_HOSTS = {
	GITHUB: 'github.com',
	LINKEDIN: 'linkedin.com',
	BEHANCE: 'behance.net',
	VELOG: 'velog.io',
} as const satisfies Record<KnownLinkService, string>;

export type DipperLink =
	| { kind: 'known'; url: string; service: KnownLinkService; label: string }
	| { kind: 'site'; url: string; origin: string; label: string };

/** 주소 모양이 아니면 null이에요. 그런 링크는 그리지 않아요. */
export const parseDipperLink = (url: string): DipperLink | null => {
	let parsed: URL;
	try {
		parsed = new URL(url);
	} catch {
		return null;
	}
	if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;

	const host = parsed.hostname.replace(/^www\./, '');
	const service = KNOWN_LINK_SERVICES.find((candidate) => {
		const serviceHost = KNOWN_LINK_SERVICE_HOSTS[candidate];
		return host === serviceHost || host.endsWith(`.${serviceHost}`);
	});
	if (service) {
		return { kind: 'known', url, service, label: KNOWN_LINK_SERVICE_LABELS[service] };
	}
	return { kind: 'site', url, origin: parsed.origin, label: host };
};

const WEEKDAY_SET_LABELS: { days: Weekday[]; label: string }[] = [
	{ days: [...WEEKDAYS], label: '매일' },
	{ days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], label: '평일' },
	{ days: ['SAT', 'SUN'], label: '주말' },
];

/** 월–금은 ‘평일’, 토·일은 ‘주말’로 묶고, 나머지는 요일을 이어 보여줘요. */
export const formatWeekdays = (days: Weekday[]) => {
	const sorted = WEEKDAYS.filter((day) => days.includes(day));
	const grouped = WEEKDAY_SET_LABELS.find(
		({ days: set }) => set.length === sorted.length && set.every((day) => sorted.includes(day)),
	);
	return grouped?.label ?? sorted.map((day) => WEEKDAY_LABELS[day]).join('·');
};

/** 예) 평일 19:00 – 22:00 · 토 세션 끝나고 18:00 – 21:00 */
export const formatAvailableTime = ({ days, startTime, endTime, memo }: CoffeeChatAvailableTime) =>
	[formatWeekdays(days), memo, `${startTime} – ${endTime}`].filter(Boolean).join(' ');

/** 평균 응답 시간을 시간 단위로 올려서 보여줘요. 1시간이 안 되면 1시간이에요. */
export const formatResponseTime = (averageResponseMinutes: number | null) => {
	if (averageResponseMinutes === null) return null;
	const hours = Math.max(1, Math.ceil(averageResponseMinutes / 60));
	return `보통 ${hours}시간 안에 답해요`;
};

/** 비율이 높은 순서로 정렬해요. 같으면 키워드 순서를 따라요. 1위만 강조해요. */
export const sortKeywordStats = (stats: CoffeeChatKeywordStat[]) =>
	stats.toSorted(
		(a, b) =>
			b.percent - a.percent ||
			COFFEE_CHAT_REVIEW_KEYWORDS.indexOf(a.keyword) -
				COFFEE_CHAT_REVIEW_KEYWORDS.indexOf(b.keyword),
	);
