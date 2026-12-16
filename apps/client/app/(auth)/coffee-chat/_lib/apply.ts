import type { CoffeeChatAvailableTime } from './dipper-card';

/**
 * 커피챗 신청 1/2 · 2/2가 함께 쓰는 데이터 모양이에요.
 * 두 단계의 입력값은 한 신청 상태로 묶어 들고 다니고, 완료 전까지 서버에 보내지 않아요.
 */

/** 나누고 싶은 이야기 최대 글자 수 (공백 포함) */
export const APPLY_STORY_MAX_LENGTH = 300;

/** 신청 받는 디퍼. 2/2에서 상대가 가능한 시간을 안내할 때도 써요. */
export interface CoffeeChatApplyPartner {
	memberId: number;
	name: string;
	availableTimes: CoffeeChatAvailableTime[];
}

export interface CoffeeChatApplyDraft {
	/** 나누고 싶은 이야기. 보낼 때 앞뒤 공백을 지워요. */
	story: string;
}

export const EMPTY_APPLY_DRAFT: CoffeeChatApplyDraft = { story: '' };

/** 공백만 있으면 쓰지 않은 것으로 봐요. */
export const isApplyStoryFilled = (story: string) => story.trim().length > 0;
