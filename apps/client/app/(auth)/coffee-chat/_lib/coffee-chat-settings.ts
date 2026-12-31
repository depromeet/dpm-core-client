import type { CoffeeChatAvailableTime, Weekday } from './dipper-card';

export interface CoffeeChatSettings {
	/** 켜면 커피챗 홈 열어둔 디퍼 목록에 내가 보여요. */
	isOpen: boolean;
	availableTimes: CoffeeChatAvailableTime[];
}

export type SaveCoffeeChatSettings = (settings: CoffeeChatSettings) => Promise<void>;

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
