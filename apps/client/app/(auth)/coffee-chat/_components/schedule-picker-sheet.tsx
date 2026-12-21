'use client';

import { useState } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import {
	CALENDAR_WEEKDAY_LABELS,
	type CalendarMonth,
	type CoffeeChatScheduleSelection,
	type CoffeeChatSlotCalendar,
	formatCalendarMonth,
	formatScheduleDate,
	getCalendarWeeks,
	getDayOfMonth,
	isSameSelection,
	shiftCalendarMonth,
	toCalendarMonth,
} from '../_lib/apply-schedule';

interface SchedulePickerSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	partnerName: string;
	/** 시트 아래 안내. 없으면 ‘흐린 날짜는 {이름}님이 만날 수 없는 날이에요.’예요. */
	note?: string;
	calendar: CoffeeChatSlotCalendar;
	/** 이미 고른 일시. 시트를 다시 열면 이 값으로 시작해요. */
	value: CoffeeChatScheduleSelection | null;
	/** 다른 제안이나 신청자가 낸 제안의 일시. 같은 일시는 고를 수 없어요. */
	excludedSelections?: (CoffeeChatScheduleSelection | null)[];
	onConfirm: (selection: CoffeeChatScheduleSelection) => void;
}

/**
 * 날짜 및 시간 선택 시트 (SEC-02-F04)
 * 처음엔 달력만 보여주고, 날짜를 고르면 같은 시트 아래에 그 날의 시간 칩이 열려요.
 */
export const SchedulePickerSheet = ({ open, onOpenChange, ...props }: SchedulePickerSheetProps) => (
	<Drawer open={open} onOpenChange={onOpenChange}>
		<DrawerContent className="max-h-[92dvh] rounded-t-3xl bg-white">
			{/* 열 때마다 고른 값에서 새로 시작해요. */}
			{open ? <SchedulePickerBody {...props} onClose={() => onOpenChange(false)} /> : null}
		</DrawerContent>
	</Drawer>
);

const SchedulePickerBody = ({
	partnerName,
	note = `흐린 날짜는 ${partnerName}님이 만날 수 없는 날이에요.`,
	calendar,
	value,
	excludedSelections = [],
	onConfirm,
	onClose,
}: Omit<SchedulePickerSheetProps, 'open' | 'onOpenChange'> & { onClose: () => void }) => {
	const availableDates = calendar.availableDays.map(({ date }) => date);
	// 고를 수 있는 날이 없으면 이미 고른 날짜의 달을 보여줘요. 둘 다 없으면 서버가 이번 달을 내려줘요.
	const firstMonth = toCalendarMonth(availableDates[0] ?? value?.date ?? calendar.month);
	const lastMonth = toCalendarMonth(availableDates.at(-1) ?? firstMonth);

	const [month, setMonth] = useState<CalendarMonth>(
		value ? toCalendarMonth(value.date) : firstMonth,
	);
	const [selectedDate, setSelectedDate] = useState<string | null>(value?.date ?? null);
	const [selectedTime, setSelectedTime] = useState<string | null>(value?.time ?? null);

	const selectedDay = calendar.availableDays.find(({ date }) => date === selectedDate);
	const canConfirm = Boolean(selectedDate && selectedTime);

	const handleSelectDate = (date: string) => {
		if (date === selectedDate) return;
		setSelectedDate(date);
		setSelectedTime(null);
	};

	const handleConfirm = () => {
		if (!selectedDate || !selectedTime) return;
		onConfirm({ date: selectedDate, time: selectedTime });
		onClose();
	};

	return (
		<div className="flex flex-col gap-4 overflow-y-auto px-5 pt-3 pb-[calc(34px+var(--safe-area-inset-bottom))]">
			<span aria-hidden="true" className="mx-auto h-1 w-9 shrink-0 rounded-full bg-gray-200" />
			<DrawerTitle className="text-title2 font-bold text-gray-900">날짜 및 시간</DrawerTitle>
			<DrawerDescription className="sr-only">{note}</DrawerDescription>

			<section aria-label="날짜" className="flex flex-col gap-3">
				<div className="flex items-center justify-center gap-5">
					<MonthButton
						direction="previous"
						disabled={month <= firstMonth}
						onClick={() => setMonth(shiftCalendarMonth(month, -1))}
					/>
					<h3 aria-live="polite" className="text-[16px] leading-[22px] font-bold text-gray-900">
						{formatCalendarMonth(month)}
					</h3>
					<MonthButton
						direction="next"
						disabled={month >= lastMonth}
						onClick={() => setMonth(shiftCalendarMonth(month, 1))}
					/>
				</div>
				<table
					aria-label={formatCalendarMonth(month)}
					className="w-full table-fixed border-collapse"
				>
					<thead>
						<tr>
							{CALENDAR_WEEKDAY_LABELS.map((label) => (
								<th
									key={label}
									scope="col"
									className="pb-1 text-center text-body2 font-semibold text-gray-400"
								>
									{label}
								</th>
							))}
						</tr>
					</thead>
					<tbody>
						{getCalendarWeeks(month).map((week) => (
							<tr key={week.find(Boolean)}>
								{week.map((date, index) => (
									<td key={date ?? `blank-${index}`} className="h-11 p-0">
										{date ? (
											<DateButton
												date={date}
												available={availableDates.includes(date)}
												selected={date === selectedDate}
												onSelect={handleSelectDate}
											/>
										) : null}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</section>

			{selectedDay ? (
				<section aria-labelledby="schedule-time-title" className="flex flex-col gap-3">
					<hr className="border-gray-500/[0.13]" />
					<div className="flex items-center gap-1.5">
						<h3 id="schedule-time-title" className="text-title2 font-bold text-gray-900">
							시간
						</h3>
						<span className="text-body2 font-medium tracking-[-0.02em] text-gray-500">
							{formatScheduleDate(selectedDay.date)} · {selectedDay.timeRange.start} –{' '}
							{selectedDay.timeRange.end} 사이
						</span>
					</div>
					<ul className="grid grid-cols-4 gap-2">
						{selectedDay.slots.map(({ time, available }) => {
							const excluded = excludedSelections.some((excludedSelection) =>
								isSameSelection(excludedSelection, { date: selectedDay.date, time }),
							);
							const selected = time === selectedTime;
							return (
								<li key={time}>
									<button
										type="button"
										aria-pressed={selected}
										disabled={!available || excluded}
										onClick={() => setSelectedTime(time)}
										className={cn(
											'flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border text-body1 transition-colors disabled:cursor-not-allowed',
											selected
												? 'border-gray-800 bg-gray-800 font-semibold text-white'
												: 'border-gray-200 bg-white font-medium text-gray-800',
											'disabled:border-gray-100 disabled:bg-gray-50 disabled:text-gray-300',
										)}
									>
										{time}
									</button>
								</li>
							);
						})}
					</ul>
				</section>
			) : null}

			<div className="flex flex-col items-center gap-3">
				<button
					type="button"
					disabled={!canConfirm}
					onClick={handleConfirm}
					className={cn(
						'flex h-12 w-full cursor-pointer items-center justify-center rounded-lg text-body1 font-semibold transition-colors disabled:cursor-not-allowed',
						canConfirm ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-400',
					)}
				>
					선택 완료
				</button>
				<p className="text-[12px] leading-[18px] text-gray-400">{note}</p>
			</div>
		</div>
	);
};

const DateButton = ({
	date,
	available,
	selected,
	onSelect,
}: {
	date: string;
	available: boolean;
	selected: boolean;
	onSelect: (date: string) => void;
}) => (
	<button
		type="button"
		aria-label={formatScheduleDate(date)}
		aria-pressed={selected}
		disabled={!available}
		onClick={() => onSelect(date)}
		className={cn(
			'mx-auto flex size-10 cursor-pointer items-center justify-center rounded-full text-body1 transition-colors disabled:cursor-default',
			selected ? 'bg-gray-800 font-semibold text-white' : 'font-medium text-gray-900',
			'disabled:text-gray-300',
		)}
	>
		{getDayOfMonth(date)}
	</button>
);

const MonthButton = ({
	direction,
	disabled,
	onClick,
}: {
	direction: 'previous' | 'next';
	disabled: boolean;
	onClick: () => void;
}) => (
	<button
		type="button"
		aria-label={direction === 'previous' ? '이전 달' : '다음 달'}
		disabled={disabled}
		onClick={onClick}
		className="flex size-5 cursor-pointer items-center justify-center text-gray-400 disabled:cursor-default disabled:opacity-30"
	>
		<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
			<path
				d={direction === 'previous' ? 'M12.5 5L7.5 10L12.5 15' : 'M7.5 5L12.5 10L7.5 15'}
				stroke="currentColor"
				strokeWidth="1.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	</button>
);
