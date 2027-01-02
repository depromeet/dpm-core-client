import type { CoffeeChatScheduleSelection } from './apply-schedule';
import type { CoffeeChatHomeSummary } from './coffee-chat-home';
import { MOCK_SCHEDULE_TODAY } from './mock-apply-schedule';
import { MOCK_COFFEE_CHAT_HOME_SUMMARY, MOCK_OPEN_DIPPERS } from './mock-coffee-chat-home';
import { MOCK_MY_COFFEE_CHAT_OVERVIEW } from './mock-my-coffee-chat';
import type { MyCoffeeChat, MyCoffeeChatOverview } from './my-coffee-chat';
import type {
	CoffeeChatReceivedRequest,
	CoffeeChatReceivedRequestStatus,
} from './received-request';

/**
 * 받은 신청에 응답하는 흐름을 서버 없이 확인하는 목 데이터예요.
 * 커피챗 API가 나오면 이 파일 대신 서버 응답과 쿼리 무효화로 바꿔요.
 */

/** 받은 신청 두 건에 아직 응답하지 않은 상태에서 시작해요. */
export const MOCK_RECEIVED_OVERVIEW: MyCoffeeChatOverview = {
	...MOCK_MY_COFFEE_CHAT_OVERVIEW,
	upcoming: [],
	requests: MOCK_MY_COFFEE_CHAT_OVERVIEW.requests.filter((item) => item.status !== 'CONFIRMED'),
};

/** 내 커피챗 목록으로 홈 상단 카드를 정해요. 확정 일정 → 받은 신청 → 열어둔 디퍼 순이에요. */
export const getMockHomeSummary = (overview: MyCoffeeChatOverview): CoffeeChatHomeSummary => {
	const pending = overview.requests.filter(
		(item) => item.direction === 'RECEIVED' && item.status === 'PENDING',
	);
	const heroCard: CoffeeChatHomeSummary['heroCard'] =
		overview.upcoming.length > 0
			? { case: 'UPCOMING', coffeeChats: overview.upcoming }
			: pending.length > 0
				? {
						case: 'RECEIVED',
						pendingCount: pending.length,
						pendingCoffeeChatId: pending.length === 1 ? pending[0].coffeeChatId : null,
					}
				: { case: 'OPEN', openDipperCount: MOCK_OPEN_DIPPERS.length };
	return { ...MOCK_COFFEE_CHAT_HOME_SUMMARY, heroCard };
};

const findCoffeeChat = (overview: MyCoffeeChatOverview, coffeeChatId: number) =>
	[...overview.requests, ...overview.history].find((item) => item.coffeeChatId === coffeeChatId);

/** 받은 신청(대기)과 내가 받은 역제안(확인하기)만 응답할 수 있어요. */
const canRespond = (item: MyCoffeeChat) =>
	(item.direction === 'RECEIVED' && item.status === 'PENDING') ||
	(item.direction === 'SENT' && item.status === 'COUNTER_PROPOSED');

/**
 * 받은 신청 화면에 보여줄 상태예요. 이미 응답한 신청은 수락 · 거절 결과를 보여주고,
 * 받은 신청 화면으로 열 수 없는 커피챗(보낸 대기 신청 · 내가 보낸 역제안 · 만남 완료)은 null이에요.
 */
export const getMockReceivedRequestStatus = (
	overview: MyCoffeeChatOverview,
	request: CoffeeChatReceivedRequest,
): CoffeeChatReceivedRequestStatus | null => {
	const item = findCoffeeChat(overview, request.coffeeChatId);
	if (!item) return null;
	if (canRespond(item)) return request.status;

	switch (item.status) {
		case 'CONFIRMED':
		case 'REJECTED':
		case 'EXPIRED':
			return item.status;
		default:
			return null;
	}
};

export const assertCanRespondToMockRequest = (
	overview: MyCoffeeChatOverview,
	coffeeChatId: number,
) => {
	const item = findCoffeeChat(overview, coffeeChatId);
	if (!item || !canRespond(item)) throw new Error('이미 응답한 신청이에요.');
};

export type MockRequestResponse =
	| { status: 'REJECTED' }
	| { status: 'CONFIRMED'; selection: CoffeeChatScheduleSelection; place: string };

/**
 * 응답 결과를 내 커피챗 목록에 반영해요.
 * - 수락: 고른 일정으로 확정하고 예정된 커피챗에 가까운 순으로 넣어요.
 * - 거절: 신청 탭에서 빼고 지난 커피챗 맨 위에 넣어요.
 */
export const respondToMockRequest = (
	overview: MyCoffeeChatOverview,
	coffeeChatId: number,
	response: MockRequestResponse,
): MyCoffeeChatOverview => {
	assertCanRespondToMockRequest(overview, coffeeChatId);
	const item = overview.requests.find((entry) => entry.coffeeChatId === coffeeChatId);
	if (!item) throw new Error('이미 응답한 신청이에요.');

	const updated: MyCoffeeChat = {
		...item,
		status: response.status,
		isUnread: false,
		responseDueLabel: null,
		otherProposalCount: 0,
	};

	if (response.status === 'REJECTED') {
		return {
			...overview,
			requests: overview.requests.filter((entry) => entry !== item),
			history: [updated, ...overview.history],
		};
	}

	const { date, time } = response.selection;
	const scheduledAt = `${date}T${time}:00+09:00`;
	const dDay = Math.round((Date.parse(date) - Date.parse(MOCK_SCHEDULE_TODAY)) / 86_400_000);
	const upcoming = [
		...overview.upcoming,
		{
			coffeeChatId,
			scheduledAt,
			dDay,
			partner: item.partner,
			place: response.place,
			openChatUrl: null,
		},
	].toSorted((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));

	return {
		...overview,
		upcoming,
		requests: overview.requests.map((entry) =>
			entry === item ? { ...updated, scheduledAt, dDay } : entry,
		),
	};
};

/**
 * 받은 신청에 다른 시간을 제안한 결과를 내 커피챗 목록에 반영해요.
 * 신청 탭에 남고 '응답 대기'(내가 다른 시간 제안)로 바뀌어, 홈의 받은 신청 건수에서 빠져요.
 */
export const counterProposeMockRequest = (
	overview: MyCoffeeChatOverview,
	coffeeChatId: number,
	proposals: [CoffeeChatScheduleSelection, CoffeeChatScheduleSelection],
): MyCoffeeChatOverview => {
	const item = overview.requests.find((entry) => entry.coffeeChatId === coffeeChatId);
	if (!item || item.direction !== 'RECEIVED' || item.status !== 'PENDING') {
		throw new Error('다른 시간을 제안할 수 없는 신청이에요.');
	}
	const [{ date, time }] = proposals;
	return {
		...overview,
		requests: overview.requests.map((entry) =>
			entry === item
				? {
						...entry,
						status: 'COUNTER_PROPOSED',
						scheduledAt: `${date}T${time}:00+09:00`,
						otherProposalCount: proposals.length - 1,
						isUnread: false,
						responseDueLabel: null,
					}
				: entry,
		),
	};
};
