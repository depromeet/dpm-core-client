import type { Part } from '@dpm-core/api';

const COFFEE_CHAT_PART_LABELS = {
	DESIGN: '디자인',
	WEB: '웹',
	SERVER: '서버',
	IOS: 'iOS',
	ANDROID: 'Android',
	ETC: '기타',
} as const satisfies Record<Part, string>;

export const formatPartLabel = (part: Part) => COFFEE_CHAT_PART_LABELS[part];

const dateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
	timeZone: 'Asia/Seoul',
	month: 'numeric',
	day: 'numeric',
	weekday: 'short',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23',
});

/** 만남 일시를 KST 기준 `12월 12일 (토) 18:30` 형식으로 보여줘요. */
export const formatCoffeeChatDateTime = (isoString: string) => {
	const parts = Object.fromEntries(
		dateTimeFormat.formatToParts(new Date(isoString)).map(({ type, value }) => [type, value]),
	);
	return `${parts.month}월 ${parts.day}일 (${parts.weekday}) ${parts.hour}:${parts.minute}`;
};

/** 당일이면 D-day 대신 '오늘'로 보여줘요. */
export const formatDDay = (dDay: number) => (dDay <= 0 ? '오늘' : `D-${dDay}`);
