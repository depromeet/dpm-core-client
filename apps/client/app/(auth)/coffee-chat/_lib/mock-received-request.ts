import { MOCK_MY_COFFEE_CHAT_REQUESTS } from './mock-my-coffee-chat';
import type {
	AcceptCoffeeChatRequest,
	CoffeeChatReceivedRequest,
	CounterProposeCoffeeChatRequest,
	RejectCoffeeChatRequest,
} from './received-request';

const HOUR = 60 * 60 * 1000;

/** 시안의 이서버가 보낸 신청. 답장 기한은 지금부터 47시간 12분 남았어요. */
export const createMockReceivedRequest = (
	overrides: Partial<CoffeeChatReceivedRequest> = {},
): CoffeeChatReceivedRequest => ({
	coffeeChatId: 21,
	applicant: {
		memberId: 1002,
		name: '이서버',
		part: 'SERVER',
		cohort: 19,
		teamNumber: 5,
		company: '네이버 재직',
		interests: ['백엔드', '인프라', '커리어'],
		introduction: 'API 설계부터 배포까지, 서버 이야기라면 언제든 좋아요.',
		links: [
			'https://www.behance.net/depromeet',
			'https://www.linkedin.com/company/depromeet/',
			'https://github.com/depromeet',
		],
	},
	story:
		'포트폴리오에서 프로세스를 어떻게 보여주는지, 디자이너와 협업할 때 개발자가 챙기면 좋은 점이 궁금해요.',
	place: '강남역 2번 출구 근처 카페',
	proposals: [
		{ date: '2026-11-28', time: '18:30' },
		{ date: '2026-12-01', time: '19:30' },
	],
	respondBy: new Date(Date.now() + 47 * HOUR + 12 * 60 * 1000).toISOString(),
	status: 'PENDING',
	canCounterPropose: true,
	...overrides,
});

export const MOCK_RECEIVED_REQUEST = createMockReceivedRequest();

const wait = (milliseconds: number) =>
	new Promise<void>((resolve) => {
		setTimeout(resolve, milliseconds);
	});

/** 응답 API처럼 잠깐 기다렸다가 끝나요. */
export const mockAcceptRequest: AcceptCoffeeChatRequest = async () => {
	await wait(600);
};

export const mockRejectRequest: RejectCoffeeChatRequest = async () => {
	await wait(600);
};

export const mockCounterProposeRequest: CounterProposeCoffeeChatRequest = async () => {
	await wait(600);
};

/** 받은 신청 번호로 목 신청을 만들어요. */
/**
 * 내 커피챗 목록에서 들어오면 목록과 같은 상대 · 상태를 보여줘요.
 * 다른 시간 제안을 받은 신청은 다시 제안할 수 없어요.
 */
export const getMockReceivedRequest = (coffeeChatId: number) => {
	const listed = MOCK_MY_COFFEE_CHAT_REQUESTS.find((item) => item.coffeeChatId === coffeeChatId);
	const base = createMockReceivedRequest({ coffeeChatId });
	if (!listed) return base;
	return createMockReceivedRequest({
		coffeeChatId,
		applicant: {
			...base.applicant,
			memberId: listed.partner.memberId,
			name: listed.partner.name,
			part: listed.partner.part,
			teamNumber: listed.partner.teamNumber,
		},
		proposals: [
			{ date: listed.scheduledAt.slice(0, 10), time: listed.scheduledAt.slice(11, 16) },
			base.proposals[1],
		],
		canCounterPropose: listed.status !== 'COUNTER_PROPOSED',
	});
};
