import type { Part } from '@dpm-core/api';

import {
	type CoffeeChatScheduleSelection,
	type CoffeeChatSlotCalendar,
	isSameSelection,
} from './apply-schedule';
import type { CoffeeChatAvailableTime } from './dipper-card';

/**
 * 커피챗 신청 1/3 · 2/3 · 3/3이 함께 쓰는 데이터 모양이에요.
 * 두 단계의 입력값은 한 신청 상태로 묶어 들고 다니고, 완료 전까지 서버에 보내지 않아요.
 */

/** 신청 단계 수 · 1/3 이야기 · 2/3 일정 · 3/3 오픈채팅 링크 */
export const APPLY_STEP_COUNT = 3;

/** 나누고 싶은 이야기 최대 글자 수 (공백 포함) */
export const APPLY_STORY_MAX_LENGTH = 300;

/** 만날 장소 최대 글자 수 */
export const APPLY_PLACE_MAX_LENGTH = 50;

/** 신청 받는 디퍼. 2/3에서 상대가 가능한 시간을 안내할 때도 써요. */
export interface CoffeeChatApplyPartner {
	memberId: number;
	name: string;
	part: Part;
	availableTimes: CoffeeChatAvailableTime[];
	/** 상대 가능 시간에서 확정된 커피챗과 지난 시간을 뺀 날짜별 슬롯 */
	slotCalendar: CoffeeChatSlotCalendar;
}

export type CoffeeChatProposals = [
	CoffeeChatScheduleSelection | null,
	CoffeeChatScheduleSelection | null,
];

export interface CoffeeChatApplyDraft {
	/** 나누고 싶은 이야기. 보낼 때 앞뒤 공백을 지워요. */
	story: string;
	/** 제안 1 · 2 */
	proposals: CoffeeChatProposals;
	place: string;
	/** 신청이 수락되면 상대에게만 보여주는 오픈채팅 링크 */
	openChatUrl: string;
}

export const EMPTY_APPLY_DRAFT: CoffeeChatApplyDraft = {
	story: '',
	proposals: [null, null],
	place: '',
	openChatUrl: '',
};

/** 서버에 보내는 신청 내용. 앞뒤 공백을 지운 값이에요. */
export interface CoffeeChatApplyRequest {
	partnerMemberId: number;
	story: string;
	proposals: [CoffeeChatScheduleSelection, CoffeeChatScheduleSelection];
	place: string;
	openChatUrl: string;
}

export interface CoffeeChatApplyResult {
	coffeeChatId: number;
	/** 신청 일시 (ISO 8601) */
	appliedAt: string;
}

export type SubmitCoffeeChatApply = (
	request: CoffeeChatApplyRequest,
) => Promise<CoffeeChatApplyResult>;

/** 제안 2개와 장소를 다 채워야 3/3으로 넘어가요. */
export const isApplyScheduleFilled = ({ proposals, place }: CoffeeChatApplyDraft) =>
	proposals.every(Boolean) && !isSameSelection(...proposals) && place.trim().length > 0;

const OPEN_CHAT_URL_PATTERN = /^https:\/\/open\.kakao\.com\/\S+$/;

/** open.kakao.com 링크만 받아요. */
export const isOpenChatUrl = (url: string) => OPEN_CHAT_URL_PATTERN.test(url.trim());

/** 1/3 · 2/3 · 3/3을 모두 채웠으면 보낼 신청 내용을 만들어요. */
export const toApplyRequest = (
	partnerMemberId: number,
	{ story, proposals: [first, second], place, openChatUrl }: CoffeeChatApplyDraft,
): CoffeeChatApplyRequest | null => {
	if (
		!isApplyStoryFilled(story) ||
		!first ||
		!second ||
		isSameSelection(first, second) ||
		!place.trim()
	)
		return null;
	if (!isOpenChatUrl(openChatUrl)) return null;
	return {
		partnerMemberId,
		story: story.trim(),
		proposals: [first, second],
		place: place.trim(),
		openChatUrl: openChatUrl.trim(),
	};
};

/** 공백만 있으면 쓰지 않은 것으로 봐요. */
export const isApplyStoryFilled = (story: string) => story.trim().length > 0;
