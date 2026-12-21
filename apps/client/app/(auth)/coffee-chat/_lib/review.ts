import type { CoffeeChatPartner } from './coffee-chat-home';
import type { CoffeeChatReviewKeyword } from './dipper-card';

export const REVIEW_COMMENT_MAX_LENGTH = 300;
/** 이 글자 수를 넘으면 정성 후기 이벤트 대상이에요. */
export const THOUGHTFUL_REVIEW_LENGTH = 100;

export interface CoffeeChatReviewTarget {
	coffeeChatId: number;
	partner: CoffeeChatPartner;
	/**
	 * WRITABLE: 작성 기한 안(만남 다음 날부터 2일)
	 * WRITTEN: 이미 씀 · EXPIRED: 기한 지남
	 */
	status: 'WRITABLE' | 'WRITTEN' | 'EXPIRED';
}

export type SubmitCoffeeChatReviewRequest =
	| {
			coffeeChatId: number;
			attended: true;
			keywords: CoffeeChatReviewKeyword[];
			/** 한 줄 후기 · 상대에게만 보여요. 비우면 null이에요. */
			comment: string | null;
	  }
	| { coffeeChatId: number; attended: false };

export type SubmitCoffeeChatReview = (request: SubmitCoffeeChatReviewRequest) => Promise<void>;
