import type { CoffeeChatReviewKeyword } from '@dpm-core/api';

import type { CoffeeChatPartner } from './coffee-chat-home';
import type { MyCoffeeChatDirection } from './my-coffee-chat';

/** 후기 한 건 · 키워드와 한 줄 후기(선택) · 작성일 */
export interface CoffeeChatReview {
	keywords: CoffeeChatReviewKeyword[];
	comment: string | null;
	/** 작성 시각 (ISO 8601) */
	writtenAt: string;
}

/**
 * 내가 남긴 후기 (Figma 커피챗 상세 · 케이스 3~5)
 * - WRITTEN: 키워드와 한 줄 후기를 읽기 전용으로 보여줘요. 남긴 뒤엔 수정할 수 없어요.
 * - PENDING: 만남 다음 날부터 2일 동안 [후기 작성]을 보여줘요.
 * - EXPIRED: 기한이 지나 버튼 없이 안내만 보여줘요.
 * - NO_SHOW: '상대가 오지 않았어요'로 접수했어요. 운영진이 확인해요.
 */
export type MyCoffeeChatReviewState =
	| { status: 'WRITTEN'; review: CoffeeChatReview }
	| { status: 'PENDING' }
	| { status: 'EXPIRED' }
	| { status: 'NO_SHOW' };

/**
 * 상대가 남긴 후기 (Figma 커피챗 상세 · 케이스 6~8)
 * - WRITTEN: 나에게만 보여요.
 * - WAITING: 상대가 남기면 알림으로 알려줘요.
 * - EXPIRED: 더 기다릴 게 없어서 알림 문구를 빼요.
 */
export type PartnerCoffeeChatReviewState =
	| { status: 'WRITTEN'; review: CoffeeChatReview }
	| { status: 'WAITING' }
	| { status: 'EXPIRED' };

/** 지난 커피챗 상세 · 만남 정보 → 궁금한 점 → 내가 남긴 후기 → 상대가 남긴 후기 순이에요. */
export interface CoffeeChatHistoryDetail {
	coffeeChatId: number;
	direction: MyCoffeeChatDirection;
	partner: CoffeeChatPartner;
	/** 만난 일시 (ISO 8601) */
	scheduledAt: string;
	place: string;
	/** 신청할 때 보낸 나누고 싶은 이야기와 신청한 날 */
	question: { text: string; askedAt: string };
	myReview: MyCoffeeChatReviewState;
	partnerReview: PartnerCoffeeChatReviewState;
}

/** 받은 신청이면 `최웹님이 궁금한 점`, 보낸 신청이면 `내가 궁금했던 점` */
export const getQuestionTitle = (detail: CoffeeChatHistoryDetail) =>
	detail.direction === 'RECEIVED' ? `${detail.partner.name}님이 궁금한 점` : '내가 궁금했던 점';

const shortDateFormat = new Intl.DateTimeFormat('ko-KR', {
	timeZone: 'Asia/Seoul',
	month: 'numeric',
	day: 'numeric',
	weekday: 'short',
});

const shortDateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
	timeZone: 'Asia/Seoul',
	month: 'numeric',
	day: 'numeric',
	weekday: 'short',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
});

const toParts = (format: Intl.DateTimeFormat, isoString: string) =>
	Object.fromEntries(
		format.formatToParts(new Date(isoString)).map(({ type, value }) => [type, value]),
	);

/** 작성일 · 신청일 · `11/30 (월)` */
export const formatHistoryDate = (isoString: string) => {
	const parts = toParts(shortDateFormat, isoString);
	return `${parts.month}/${parts.day} (${parts.weekday})`;
};

/** 만난 일시 · `11/29 (토) 18:30` */
export const formatHistoryDateTime = (isoString: string) => {
	const parts = toParts(shortDateTimeFormat, isoString);
	return `${parts.month}/${parts.day} (${parts.weekday}) ${parts.hour}:${parts.minute}`;
};
