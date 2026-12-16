import type { CoffeeChatAvailableDay, CoffeeChatSlotCalendar } from './apply-schedule';
import { type CoffeeChatAvailableTime, WEEKDAYS } from './dipper-card';
import { MOCK_DIPPER_CARD } from './mock-dipper-card';

/** 스토리가 매번 같은 달력을 그리도록 시안과 같은 ‘오늘’을 써요. */
export const MOCK_SCHEDULE_TODAY = '2026-11-25';

const toMinutes = (time: string) => {
	const [hour, minute] = time.split(':').map(Number);
	return hour * 60 + minute;
};

const toTime = (minutes: number) =>
	`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

interface CreateMockSlotCalendarOptions {
	availableTimes: CoffeeChatAvailableTime[];
	today: string;
	/** 오늘 다음 날부터 며칠까지 열어둘지 */
	days?: number;
	/** 이미 확정된 커피챗 `YYYY-MM-DD HH:mm` */
	bookedSlots?: string[];
}

/** 서버의 가능한 슬롯 API처럼 상대 가능 시간에서 지난 날과 확정된 시간을 빼서 만들어요. */
export const createMockSlotCalendar = ({
	availableTimes,
	today,
	days = 35,
	bookedSlots = [],
}: CreateMockSlotCalendarOptions): CoffeeChatSlotCalendar => {
	const [year, month, day] = today.split('-').map(Number);
	const availableDays: CoffeeChatAvailableDay[] = [];

	for (let offset = 1; offset <= days; offset += 1) {
		const current = new Date(Date.UTC(year, month - 1, day + offset));
		const date = current.toISOString().slice(0, 10);
		const weekday = WEEKDAYS[(current.getUTCDay() + 6) % 7];
		const availableTime = availableTimes.find(({ days: weekdays }) => weekdays.includes(weekday));
		if (!availableTime) continue;

		const slots = [];
		for (
			let minutes = toMinutes(availableTime.startTime);
			minutes <= toMinutes(availableTime.endTime);
			minutes += 30
		) {
			const time = toTime(minutes);
			slots.push({ time, available: !bookedSlots.includes(`${date} ${time}`) });
		}

		availableDays.push({
			date,
			timeRange: { start: availableTime.startTime, end: availableTime.endTime },
			slots,
		});
	}

	return { month: today.slice(0, 7), availableDays };
};

/** 시안의 김디자 · 평일 19:00 – 22:00 · 토 18:00 – 21:00, 11월 28일 19:30은 이미 확정 */
export const MOCK_SLOT_CALENDAR = createMockSlotCalendar({
	availableTimes: MOCK_DIPPER_CARD.availableTimes,
	today: MOCK_SCHEDULE_TODAY,
	bookedSlots: ['2026-11-28 19:30'],
});
