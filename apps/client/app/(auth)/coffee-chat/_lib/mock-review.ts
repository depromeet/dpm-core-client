import type { CoffeeChatHistoryDetail } from './coffee-chat-history';
import type { MyCoffeeChatOverview } from './my-coffee-chat';
import type {
	CoffeeChatReviewTarget,
	SubmitCoffeeChatReview,
	SubmitCoffeeChatReviewRequest,
} from './review';

export const createMockReviewTarget = (
	coffeeChatId: number,
	overrides: Partial<CoffeeChatReviewTarget> = {},
): CoffeeChatReviewTarget => ({
	coffeeChatId,
	partner: { memberId: 1002, name: '이서버', part: 'SERVER', teamNumber: 6 },
	status: 'WRITABLE',
	...overrides,
});

export const mockSubmitCoffeeChatReview: SubmitCoffeeChatReview = async () => {
	await new Promise((resolve) => setTimeout(resolve, 300));
};

/**
 * 후기를 남긴 결과를 목 캐시에 반영해요. 커피챗 API가 나오면 쿼리 무효화로 바꿔요.
 * - 내 커피챗 지난 탭: 그 커피챗을 '후기 씀'으로 바꿔요.
 * - 커피챗 상세: 만났다고 남긴 후기면 내 후기를 채우고, 노쇼면 접수했다고 보여줘요.
 */
export const markMockReviewWritten = (
	overview: MyCoffeeChatOverview,
	coffeeChatId: number,
): MyCoffeeChatOverview => ({
	...overview,
	history: overview.history.map((item) =>
		item.coffeeChatId === coffeeChatId ? { ...item, hasWrittenReview: true } : item,
	),
	pendingReviewCount: overview.history.some(
		(item) => item.coffeeChatId === coffeeChatId && !item.hasWrittenReview,
	)
		? Math.max(0, overview.pendingReviewCount - 1)
		: overview.pendingReviewCount,
});

export const applyMockReviewToDetail = (
	detail: CoffeeChatHistoryDetail,
	request: SubmitCoffeeChatReviewRequest,
	writtenAt: string,
): CoffeeChatHistoryDetail =>
	request.attended
		? {
				...detail,
				myReview: {
					status: 'WRITTEN',
					review: { keywords: request.keywords, comment: request.comment, writtenAt },
				},
			}
		: { ...detail, myReview: { status: 'NO_SHOW' } };

/**
 * 내 커피챗 히스토리에 있는 커피챗이면 그 상대와 후기 상태로 맞춰요.
 * 이미 후기를 남긴 커피챗이면 완료 화면을 보여줘요.
 */
export const resolveMockReviewTarget = (
	overview: MyCoffeeChatOverview,
	target: CoffeeChatReviewTarget,
): CoffeeChatReviewTarget => {
	const listed = overview.history.find((item) => item.coffeeChatId === target.coffeeChatId);
	if (!listed) return target;
	return {
		...target,
		partner: listed.partner,
		status: listed.hasWrittenReview ? 'WRITTEN' : target.status,
	};
};
