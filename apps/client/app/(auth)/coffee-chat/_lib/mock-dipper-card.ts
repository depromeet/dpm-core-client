import type {
	CoffeeChatApplyAvailability,
	CoffeeChatDipperCard,
	CoffeeChatDipperHistory,
} from './dipper-card';
import { MOCK_OPEN_DIPPERS } from './mock-coffee-chat-home';

export const MOCK_DIPPER_HISTORY: CoffeeChatDipperHistory = {
	revisit: { percent: 92, count: 11, total: 12 },
	matching: { percent: 100, averageResponseMinutes: 40 },
	reviewSummary: {
		text: '포트폴리오 구성을 구체적으로 짚어주고, 질문을 끝까지 들어줘서 도움이 많이 됐다는 후기가 많아요.',
		reviewCount: 9,
	},
	keywords: {
		reviewerCount: 9,
		stats: [
			{ keyword: 'ON_TIME', percent: 83 },
			{ keyword: 'EXPLAINS_WELL', percent: 92 },
			{ keyword: 'WANT_TO_MEET_AGAIN', percent: 75 },
			{ keyword: 'LISTENS_WELL', percent: 50 },
			{ keyword: 'HELPFUL_INDUSTRY_TALK', percent: 42 },
		],
	},
};

/** 시안의 Case 1 · 커피챗을 한 적이 있는 디퍼 */
export const MOCK_DIPPER_CARD: CoffeeChatDipperCard = {
	memberId: 101,
	name: '김디자',
	part: 'DESIGN',
	cohort: 19,
	teamNumber: 3,
	company: '토스 재직',
	links: [
		'https://www.behance.net/depromeet',
		'https://www.linkedin.com/company/depromeet/',
		'https://depromeet.notion.site/',
		'https://dipper.example.com/portfolio',
	],
	introduction: '사용자 입장에서 고민하고, 더 나은 경험을 디자인해요.',
	interests: ['포트폴리오', '현업 이야기', '커리어 전환'],
	availableTimes: [
		{ days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], startTime: '19:00', endTime: '22:00', memo: null },
		{ days: ['SAT'], startTime: '18:00', endTime: '21:00', memo: '세션 끝나고' },
	],
	history: MOCK_DIPPER_HISTORY,
	apply: { status: 'AVAILABLE' },
};

/** 시안의 Case 2 · 아직 커피챗을 한 적이 없는 디퍼 */
export const MOCK_DIPPER_CARD_WITHOUT_HISTORY: CoffeeChatDipperCard = {
	...MOCK_DIPPER_CARD,
	history: null,
};

/** 회사 인증 · 링크 · 소개가 없는 디퍼. 기수 · 팀만 보여줘요. */
export const MOCK_DIPPER_CARD_MINIMAL: CoffeeChatDipperCard = {
	memberId: 102,
	name: '최웹',
	part: 'WEB',
	cohort: 19,
	teamNumber: 1,
	company: null,
	links: [],
	introduction: null,
	interests: [],
	availableTimes: [{ days: ['SAT', 'SUN'], startTime: '10:00', endTime: '12:00', memo: null }],
	history: null,
	apply: { status: 'AVAILABLE' },
};

/** 하단 CTA 상태별 신청 가능 여부. 문구는 서버가 내려주는 값이에요. */
export const MOCK_APPLY_AVAILABILITIES = {
	sentLimit: {
		status: 'UNAVAILABLE',
		reason: 'SENT_LIMIT',
		message: '신청은 3건까지 보낼 수 있어요',
	},
	waitingResponse: {
		status: 'UNAVAILABLE',
		reason: 'WAITING_RESPONSE',
		message: '김디자님의 응답을 기다리고 있어요',
	},
	reapplyLocked: {
		status: 'UNAVAILABLE',
		reason: 'REAPPLY_LOCKED',
		message: '12월 23일부터 다시 신청할 수 있어요',
	},
	closed: { status: 'HIDDEN', reason: 'CLOSED' },
	mine: { status: 'HIDDEN', reason: 'MINE' },
} as const satisfies Record<string, CoffeeChatApplyAvailability>;

/** 열어둔 디퍼 목록의 디퍼로 명함을 만들어요. 목록에 없으면 시안 디퍼를 보여줘요. */
export const getMockDipperCard = (memberId: number): CoffeeChatDipperCard => {
	const dipper = MOCK_OPEN_DIPPERS.find((candidate) => candidate.memberId === memberId);
	if (!dipper) return { ...MOCK_DIPPER_CARD, memberId };

	return {
		...MOCK_DIPPER_CARD,
		memberId: dipper.memberId,
		name: dipper.name,
		part: dipper.part,
		teamNumber: dipper.teamNumber,
		company: dipper.company,
		history: dipper.memberId % 3 === 0 ? null : MOCK_DIPPER_HISTORY,
	};
};
