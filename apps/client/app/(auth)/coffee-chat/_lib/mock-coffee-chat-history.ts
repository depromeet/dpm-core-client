import type { CoffeeChatHistoryDetail, CoffeeChatReview } from './coffee-chat-history';
import { MOCK_MY_COFFEE_CHAT_HISTORY } from './mock-my-coffee-chat';

/** 서버 API가 나오기 전까지 지난 커피챗 상세에 쓰는 목 데이터예요. */
const MOCK_QUESTION_TEXT = '포트폴리오에서 프로세스를 어떻게 보여주는지 궁금해요.';
/** 신청한 날은 만나기 나흘 전으로 맞춰요. */
const ASKED_DAYS_BEFORE_MEETING = 4;

export const MOCK_MY_REVIEW: CoffeeChatReview = {
	keywords: ['EXPLAINS_WELL', 'ON_TIME'],
	comment: '포트폴리오에서 프로세스를 어떻게 보여주는지 구체적으로 알려주셔서 좋았어요.',
	writtenAt: '2026-12-01T21:00:00+09:00',
};

export const MOCK_PARTNER_REVIEW: CoffeeChatReview = {
	keywords: ['WANT_TO_MEET_AGAIN', 'LISTENS_WELL'],
	comment: '디자인 QA를 어떻게 나눠서 보는지 알려주셔서 좋았어요. 다음 프로젝트에 바로 써볼게요!',
	writtenAt: '2026-12-01T12:00:00+09:00',
};

const createMockHistoryDetail = (
	coffeeChatId: number,
	overrides: Partial<CoffeeChatHistoryDetail> = {},
): CoffeeChatHistoryDetail => {
	const listed = MOCK_MY_COFFEE_CHAT_HISTORY.find((item) => item.coffeeChatId === coffeeChatId);
	const scheduledAt = listed?.scheduledAt ?? '2026-11-29T18:30:00+09:00';
	const askedAt = new Date(
		Date.parse(scheduledAt) - ASKED_DAYS_BEFORE_MEETING * 86_400_000,
	).toISOString();
	return {
		coffeeChatId,
		direction: listed?.direction ?? 'RECEIVED',
		partner: listed?.partner ?? {
			memberId: 1041,
			name: '최웹',
			part: 'WEB',
			teamNumber: 3,
		},
		scheduledAt,
		place: '세션 장소 앞 카페',
		question: { text: MOCK_QUESTION_TEXT, askedAt },
		myReview: listed?.hasWrittenReview
			? { status: 'WRITTEN', review: MOCK_MY_REVIEW }
			: { status: 'PENDING' },
		partnerReview: { status: 'WAITING' },
		...overrides,
	};
};

/** 지난 커피챗 목록의 만난 커피챗(41 · 42 · 43)과 짝을 맞춰요. */
const MOCK_HISTORY_DETAILS: Record<number, CoffeeChatHistoryDetail> = {
	// 받은 신청 · 내 후기 작성 전 · 상대 후기 아직 없음
	41: createMockHistoryDetail(41),
	// 보낸 신청 · 둘 다 후기 남김
	42: createMockHistoryDetail(42, {
		partnerReview: { status: 'WRITTEN', review: MOCK_PARTNER_REVIEW },
	}),
	// 보낸 신청 · 내 후기만 남김 · 상대는 기한 지남
	43: createMockHistoryDetail(43, { partnerReview: { status: 'EXPIRED' } }),
};

export const getMockHistoryDetail = (coffeeChatId: number) =>
	MOCK_HISTORY_DETAILS[coffeeChatId] ?? null;

export { createMockHistoryDetail };
