import type { Part } from '@dpm-core/api';

import type { CoffeeChatScheduleSelection } from './apply-schedule';

/**
 * 받은 신청 화면이 그리는 데이터 모양이에요.
 * 서버 API가 나오기 전까지 퍼블리싱용으로 쓰고, 연동할 때 `@dpm-core/api` 타입으로 옮겨요.
 */

export interface CoffeeChatApplicant {
	memberId: number;
	name: string;
	part: Part;
	cohort: number;
	teamNumber: number;
	/** 회사 인증을 하지 않았으면 비어 있어요. */
	company: string | null;
	interests: string[];
	introduction: string | null;
	links: string[];
}

/**
 * - PENDING: 응답을 기다리는 중
 * - EXPIRED: 답장 기한이 지남
 * - CANCELED: 신청자가 신청을 취소함
 */
export type CoffeeChatReceivedRequestStatus =
	| 'PENDING'
	| 'EXPIRED'
	| 'CANCELED'
	| 'CONFIRMED'
	| 'REJECTED';

export interface CoffeeChatReceivedRequest {
	coffeeChatId: number;
	applicant: CoffeeChatApplicant;
	story: string;
	place: string;
	proposals: [CoffeeChatScheduleSelection, CoffeeChatScheduleSelection];
	/** 답장 기한 (ISO 8601) · 신청 + 48시간 */
	respondBy: string;
	status: CoffeeChatReceivedRequestStatus;
	/** 다른 시간은 한 번만 제안할 수 있어요. 이미 제안했거나 역제안을 받은 신청이면 false예요. */
	canCounterPropose: boolean;
}

export type AcceptCoffeeChatRequest = (params: {
	coffeeChatId: number;
	selection: CoffeeChatScheduleSelection;
}) => Promise<void>;

/** 거절 이유 코드. 신청자에게는 보이지 않고 운영 지표로만 써요. */
export const REJECT_REASONS = ['SCHEDULE', 'NO_TIME', 'DIFFERENT_TOPIC', 'CUSTOM'] as const;
export type CoffeeChatRejectReason = (typeof REJECT_REASONS)[number];

export const REJECT_REASON_LABELS = {
	SCHEDULE: '일정이 안 맞아요',
	NO_TIME: '지금은 여유가 없어요',
	DIFFERENT_TOPIC: '관심 주제가 달라요',
	CUSTOM: '직접 입력',
} as const satisfies Record<CoffeeChatRejectReason, string>;

/** 직접 입력 최대 글자 수 */
export const REJECT_REASON_MAX_LENGTH = 300;

export type RejectCoffeeChatRequest = (params: {
	coffeeChatId: number;
	/** 이유를 고르지 않아도 거절할 수 있어요. */
	reason: CoffeeChatRejectReason | null;
	/** 직접 입력을 골랐을 때만 보내요. */
	customReason: string | null;
}) => Promise<void>;

export type CounterProposeCoffeeChatRequest = (params: {
	coffeeChatId: number;
	proposals: [CoffeeChatScheduleSelection, CoffeeChatScheduleSelection];
}) => Promise<void>;

/** 응답 뒤 커피챗 홈에서 보여줄 토스트. 홈 주소의 `toast` 값으로 넘겨요. */
export const COFFEE_CHAT_RESPONSE_TOASTS = {
	accepted: '커피챗을 수락했어요.',
	rejected: '커피챗을 거절했어요.',
	countered: '새로운 시간을 제안했어요.',
} as const;
export type CoffeeChatResponseToast = keyof typeof COFFEE_CHAT_RESPONSE_TOASTS;

export const isCoffeeChatResponseToast = (value: string | null): value is CoffeeChatResponseToast =>
	value !== null && Object.hasOwn(COFFEE_CHAT_RESPONSE_TOASTS, value);

const pad = (value: number) => String(value).padStart(2, '0');

/** 답장 기한까지 남은 시간을 `47:12`(시:분) 형식으로 보여줘요. 1시간이 안 남으면 `분:초`예요. */
export const formatRemainingTime = (remainingMilliseconds: number) => {
	const totalSeconds = Math.max(0, Math.floor(remainingMilliseconds / 1000));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;
	return hours > 0 ? `${pad(hours)}:${pad(minutes)}` : `${pad(minutes)}:${pad(seconds)}`;
};
