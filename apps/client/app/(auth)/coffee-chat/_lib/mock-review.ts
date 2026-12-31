import type { CoffeeChatReviewTarget, SubmitCoffeeChatReview } from './review';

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
