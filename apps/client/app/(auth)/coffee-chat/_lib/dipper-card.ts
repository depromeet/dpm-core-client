import type {
	CoffeeChatApplyAvailability,
	CoffeeChatAvailableTime,
	CoffeeChatDipperCardDetail,
	CoffeeChatKeywordStat,
	CoffeeChatReviewKeyword,
	Part,
	Weekday,
} from '@dpm-core/api';

/** 응답 타입은 `@dpm-core/api`의 커피챗 임시 계약을 그대로 써요. */
export type {
	CoffeeChatApplyAvailability,
	CoffeeChatAvailableTime,
	CoffeeChatDipperCardDetail,
	CoffeeChatDipperHistory,
	CoffeeChatKeywordStat,
	CoffeeChatReviewKeyword,
	Weekday,
} from '@dpm-core/api';

export const WEEKDAYS = [
	'MON',
	'TUE',
	'WED',
	'THU',
	'FRI',
	'SAT',
	'SUN',
] as const satisfies readonly Weekday[];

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
] as const satisfies readonly CoffeeChatReviewKeyword[];

export const COFFEE_CHAT_REVIEW_KEYWORD_LABELS = {
	EXPLAINS_WELL: '설명을 잘해줘요',
	ON_TIME: '시간 약속을 잘 지켜요',
	WANT_TO_MEET_AGAIN: '다시 만나고 싶어요',
	LISTENS_WELL: '질문을 잘 들어줘요',
	HELPFUL_INDUSTRY_TALK: '현업 이야기가 유익했어요',
} as const satisfies Record<CoffeeChatReviewKeyword, string>;

/** 디퍼 프로필 카드와 커피챗 정보를 합친 명함 데이터예요. */
export interface CoffeeChatDipperCard extends CoffeeChatDipperCardDetail {
	memberId: number;
	name: string;
	/** 미배정이면 비어 있어요. */
	part: Part | null;
	cohort: number;
	/** 미배정이면 비어 있어요. */
	teamNumber: number | null;
}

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
export const KNOWN_LINK_SERVICES = ['GITHUB', 'LINKEDIN', 'BEHANCE', 'VELOG', 'NOTION'] as const;
export type KnownLinkService = (typeof KNOWN_LINK_SERVICES)[number];

export const KNOWN_LINK_SERVICE_LABELS = {
	GITHUB: 'GitHub',
	LINKEDIN: 'LinkedIn',
	BEHANCE: 'Behance',
	VELOG: 'velog',
	NOTION: 'Notion',
} as const satisfies Record<KnownLinkService, string>;

const KNOWN_LINK_SERVICE_HOSTS = {
	GITHUB: 'github.com',
	LINKEDIN: 'linkedin.com',
	BEHANCE: 'behance.net',
	VELOG: 'velog.io',
	NOTION: 'notion.site',
} as const satisfies Record<KnownLinkService, string>;

/** 같은 서비스로 보는 다른 주소 */
const EXTRA_LINK_SERVICE_HOSTS: Partial<Record<KnownLinkService, string[]>> = {
	NOTION: ['notion.so'],
};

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
		const serviceHosts = [
			KNOWN_LINK_SERVICE_HOSTS[candidate],
			...(EXTRA_LINK_SERVICE_HOSTS[candidate] ?? []),
		];
		return serviceHosts.some(
			(serviceHost) => host === serviceHost || host.endsWith(`.${serviceHost}`),
		);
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
