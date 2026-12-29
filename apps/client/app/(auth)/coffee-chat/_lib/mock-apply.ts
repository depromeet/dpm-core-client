import type {
	CoffeeChatApplyDraft,
	CoffeeChatApplyPartner,
	CoffeeChatApplyRequest,
	CoffeeChatApplyResult,
	SubmitCoffeeChatApply,
} from './apply';
import {
	createMockSlotCalendar,
	MOCK_SCHEDULE_TODAY,
	MOCK_SLOT_CALENDAR,
} from './mock-apply-schedule';
import { getMockDipperCard, MOCK_DIPPER_CARD } from './mock-dipper-card';

const wait = (milliseconds: number) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, milliseconds);
	});

/** 신청 생성 API처럼 잠깐 기다렸다가 신청 번호와 신청 일시를 돌려줘요. */
export const createMockSubmitApply =
	({
		appliedAt,
		delay = 600,
	}: { appliedAt?: string; delay?: number } = {}): SubmitCoffeeChatApply =>
	async () => {
		await wait(delay);
		return { coffeeChatId: 9001, appliedAt: appliedAt ?? new Date().toISOString() };
	};

export const mockSubmitApply = createMockSubmitApply();

/** 시안의 김디자에게 신청하는 경우 */
export const MOCK_APPLY_PARTNER: CoffeeChatApplyPartner = {
	memberId: MOCK_DIPPER_CARD.memberId,
	name: MOCK_DIPPER_CARD.name,
	part: MOCK_DIPPER_CARD.part ?? 'ETC',
	availableTimes: MOCK_DIPPER_CARD.availableTimes,
	slotCalendar: MOCK_SLOT_CALENDAR,
};

/** 디퍼 명함 목 데이터에서 신청 상대 정보를 만들어요. */
export const getMockApplyPartner = (memberId: number): CoffeeChatApplyPartner => {
	const { name, part, availableTimes } = getMockDipperCard(memberId);
	const slotCalendar =
		availableTimes === MOCK_APPLY_PARTNER.availableTimes
			? MOCK_SLOT_CALENDAR
			: createMockSlotCalendar({ availableTimes, today: MOCK_SCHEDULE_TODAY });
	return { memberId, name, part: part ?? 'ETC', availableTimes, slotCalendar };
};

/** 1/3 · 2/3 · 3/3을 모두 채운 신청 */
export const MOCK_APPLY_DRAFT: CoffeeChatApplyDraft = {
	story: '포트폴리오 프로세스가 궁금해요',
	proposals: [
		{ date: '2026-11-28', time: '18:30' },
		{ date: '2026-12-01', time: '19:30' },
	],
	place: '강남역 2번 출구 근처 카페',
	openChatUrl: 'https://open.kakao.com/o/sDipperChat',
};

/** 신청 완료 화면에 보여줄 보낸 신청 */
export const MOCK_APPLY_SUBMISSION: {
	request: CoffeeChatApplyRequest;
	result: CoffeeChatApplyResult;
} = {
	request: {
		partnerMemberId: MOCK_APPLY_PARTNER.memberId,
		story: MOCK_APPLY_DRAFT.story,
		proposals: [
			{ date: '2026-11-28', time: '18:30' },
			{ date: '2026-12-01', time: '19:30' },
		],
		place: MOCK_APPLY_DRAFT.place,
		openChatUrl: MOCK_APPLY_DRAFT.openChatUrl,
	},
	result: { coffeeChatId: 9001, appliedAt: '2026-11-25T14:32:00+09:00' },
};
