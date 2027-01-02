import type { CoffeeChatAvailableTime, Weekday } from './dipper-card';

export interface CoffeeChatSettings {
	/** 켜면 커피챗 홈 열어둔 디퍼 목록에 내가 보여요. 토글을 누르면 바로 저장해요. */
	isOpen: boolean;
	availableTimes: CoffeeChatAvailableTime[];
	/** 입력한 관심사는 내 명함에 보여요. */
	interests: string[];
}

/** [완료]로 가능한 시간과 관심사를 한 번에 저장해요. */
export type SaveCoffeeChatSettings = (
	settings: Pick<CoffeeChatSettings, 'availableTimes' | 'interests'>,
) => Promise<void>;

/** 열어두기 토글 · 누르는 즉시 저장해요. */
export type SaveCoffeeChatOpen = (isOpen: boolean) => Promise<void>;

/** 관심사 한 개의 최대 글자 수 */
export const INTEREST_MAX_LENGTH = 20;

/** 빈 값과 이미 있는 관심사(대소문자 · 앞뒤 공백 무시)는 추가할 수 없어요. */
export const getInterestDraftError = (draft: string, interests: string[]) => {
	const value = draft.trim();
	if (!value) return '관심사를 입력해주세요.';
	const normalized = value.toLowerCase();
	if (interests.some((interest) => interest.toLowerCase() === normalized)) {
		return '이미 추가한 관심사예요.';
	}
	return null;
};

/** 가능한 시간은 30분 단위로 골라요. `00:00` ~ `23:30` */
export const TIME_OPTIONS = Array.from({ length: 48 }, (_, index) => {
	const hours = String(Math.floor(index / 2)).padStart(2, '0');
	const minutes = index % 2 === 0 ? '00' : '30';
	return `${hours}:${minutes}`;
});

export const AVAILABLE_TIME_MEMO_MAX_LENGTH = 20;

export interface AvailableTimeDraft {
	days: Weekday[];
	startTime: string;
	endTime: string;
	memo: string;
}

export const EMPTY_AVAILABLE_TIME_DRAFT: AvailableTimeDraft = {
	days: [],
	startTime: '19:00',
	endTime: '22:00',
	memo: '',
};

/** 요일을 하나 이상 고르고, 끝 시간이 시작 시간보다 늦어야 해요. */
export const getAvailableTimeDraftError = (draft: AvailableTimeDraft) => {
	if (draft.days.length === 0) return '요일을 골라주세요.';
	if (draft.endTime <= draft.startTime) return '끝나는 시간을 시작 시간보다 늦게 골라주세요.';
	return null;
};

export const toAvailableTime = (draft: AvailableTimeDraft): CoffeeChatAvailableTime => ({
	days: draft.days,
	startTime: draft.startTime,
	endTime: draft.endTime,
	memo: draft.memo.trim() || null,
});

/** 열어두기를 켰다면 가능한 시간이 하나는 있어야 신청을 받을 수 있어요. */
export const canSaveCoffeeChatSettings = (settings: CoffeeChatSettings) =>
	!settings.isOpen || settings.availableTimes.length > 0;
