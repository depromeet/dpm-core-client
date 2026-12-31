/**
 * 날짜 및 시간 선택 시트가 그리는 데이터 모양이에요.
 * 날짜는 KST 기준 `YYYY-MM-DD`, 시간은 `HH:mm` 문자열로 다뤄요.
 * 서버는 상대 가능 시간 − 상대 확정 커피챗 − 지난 시간을 빼고 월 단위로 내려줘요.
 */

export interface CoffeeChatTimeSlot {
	/** 시작 시각 `HH:mm` (30분 단위) */
	time: string;
	/** 이미 확정된 커피챗과 겹치면 false */
	available: boolean;
}

export interface CoffeeChatAvailableDay {
	date: string;
	/** 시간 칩 위에 ‘18:00 – 21:00 사이’로 보여주는 상대 시간대 */
	timeRange: { start: string; end: string };
	slots: CoffeeChatTimeSlot[];
}

/** 여기에 없는 날짜는 지난 날이거나 상대가 만날 수 없는 날이라 흐리게 보여줘요. */
export interface CoffeeChatSlotCalendar {
	/** 처음 보여줄 달 `YYYY-MM` (KST 이번 달) */
	month: string;
	availableDays: CoffeeChatAvailableDay[];
}

export interface CoffeeChatScheduleSelection {
	date: string;
	time: string;
}

const WEEKDAY_SHORT_LABELS = ['일', '월', '화', '수', '목', '금', '토'] as const;
/** 달력은 월요일부터 시작해요. */
export const CALENDAR_WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일'] as const;

const parseDate = (date: string) => {
	const [year, month, day] = date.split('-').map(Number);
	return { year, month, day };
};

const toDateString = (year: number, month: number, day: number) =>
	`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

/** `YYYY-MM` */
export type CalendarMonth = string;

export const toCalendarMonth = (date: string): CalendarMonth => date.slice(0, 7);

export const shiftCalendarMonth = (month: CalendarMonth, offset: number): CalendarMonth => {
	const [year, monthNumber] = month.split('-').map(Number);
	const shifted = new Date(Date.UTC(year, monthNumber - 1 + offset, 1));
	return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, '0')}`;
};

/** 예) 2026년 11월 */
export const formatCalendarMonth = (month: CalendarMonth) => {
	const [year, monthNumber] = month.split('-').map(Number);
	return `${year}년 ${monthNumber}월`;
};

/**
 * 달력에 그릴 주(week) 목록이에요. 월요일부터 시작하고, 앞뒤 빈칸은 null이에요.
 */
export const getCalendarWeeks = (month: CalendarMonth): (string | null)[][] => {
	const [year, monthNumber] = month.split('-').map(Number);
	const firstWeekday = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
	const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
	const leadingBlanks = (firstWeekday + 6) % 7;

	const cells: (string | null)[] = [
		...Array.from({ length: leadingBlanks }, () => null),
		...Array.from({ length: daysInMonth }, (_, index) =>
			toDateString(year, monthNumber, index + 1),
		),
	];
	while (cells.length % 7 !== 0) cells.push(null);

	return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
};

export const getDayOfMonth = (date: string) => parseDate(date).day;

/** 예) 11월 29일 (토) */
export const formatScheduleDate = (date: string) => {
	const { year, month, day } = parseDate(date);
	const weekday = WEEKDAY_SHORT_LABELS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
	return `${month}월 ${day}일 (${weekday})`;
};

export const isSameSelection = (
	a: CoffeeChatScheduleSelection | null | undefined,
	b: CoffeeChatScheduleSelection | null | undefined,
) => Boolean(a && b && a.date === b.date && a.time === b.time);
