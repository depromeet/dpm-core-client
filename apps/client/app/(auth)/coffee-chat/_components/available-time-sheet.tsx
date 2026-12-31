'use client';

import { useState } from 'react';
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from '@dpm-core/shared';
import { cn } from '@dpm-core/utils/cn';

import { ChevronDownSmallIcon, ClockIcon } from '@/components/coffee-chat/icons';

import {
	AVAILABLE_TIME_MEMO_MAX_LENGTH,
	EMPTY_AVAILABLE_TIME_DRAFT,
	getAvailableTimeDraftError,
	TIME_OPTIONS,
	toAvailableTime,
	type AvailableTimeDraft,
} from '../_lib/coffee-chat-settings';
import {
	type CoffeeChatAvailableTime,
	type Weekday,
	WEEKDAY_LABELS,
	WEEKDAYS,
} from '../_lib/dipper-card';

interface AvailableTimeSheetProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConfirm: (availableTime: CoffeeChatAvailableTime) => void;
}

/** 가능한 시간 추가 시트 · 요일 여러 개와 시작 · 끝 시간, 메모를 골라요. */
export const AvailableTimeSheet = ({ open, onOpenChange, onConfirm }: AvailableTimeSheetProps) => (
	<Drawer open={open} onOpenChange={onOpenChange}>
		<DrawerContent className="max-h-[92dvh] rounded-t-3xl bg-white">
			{/* 열 때마다 빈 값에서 시작해요. */}
			{open ? (
				<AvailableTimeBody onConfirm={onConfirm} onClose={() => onOpenChange(false)} />
			) : null}
		</DrawerContent>
	</Drawer>
);

const AvailableTimeBody = ({
	onConfirm,
	onClose,
}: Pick<AvailableTimeSheetProps, 'onConfirm'> & { onClose: () => void }) => {
	const [draft, setDraft] = useState<AvailableTimeDraft>(EMPTY_AVAILABLE_TIME_DRAFT);
	const error = getAvailableTimeDraftError(draft);
	// 요일을 아직 안 골랐을 때는 안내 문구를 띄우지 않고 버튼만 꺼요.
	const visibleError = draft.days.length > 0 ? error : null;

	const handleToggleDay = (day: Weekday) => {
		setDraft((current) => ({
			...current,
			days: current.days.includes(day)
				? current.days.filter((item) => item !== day)
				: [...current.days, day],
		}));
	};

	const handleConfirm = () => {
		if (error) return;
		onConfirm(toAvailableTime(draft));
		onClose();
	};

	return (
		<div className="flex flex-col gap-5 overflow-y-auto px-5 pt-3 pb-[calc(34px+var(--safe-area-inset-bottom))]">
			<span aria-hidden="true" className="mx-auto h-1 w-9 shrink-0 rounded-full bg-gray-200" />
			<div className="flex flex-col gap-1">
				<DrawerTitle className="text-title2 font-bold text-gray-900">가능한 시간</DrawerTitle>
				<DrawerDescription className="text-body2 font-medium text-gray-500">
					요일과 시간대를 골라주세요.
				</DrawerDescription>
			</div>

			<fieldset className="flex flex-col gap-2">
				<legend className="pb-2 text-body2 font-semibold text-gray-700">요일</legend>
				<div className="flex justify-between">
					{WEEKDAYS.map((day) => {
						const isSelected = draft.days.includes(day);
						return (
							<button
								key={day}
								type="button"
								aria-pressed={isSelected}
								onClick={() => handleToggleDay(day)}
								className={cn(
									'size-10 cursor-pointer rounded-full border text-body2 font-semibold transition-colors',
									isSelected
										? 'border-gray-900 bg-gray-900 text-white'
										: 'border-gray-200 bg-white text-gray-700',
								)}
							>
								{WEEKDAY_LABELS[day]}
							</button>
						);
					})}
				</div>
			</fieldset>

			<fieldset className="flex flex-col gap-2">
				<legend className="pb-2 text-body2 font-semibold text-gray-700">시간</legend>
				<div className="flex items-center gap-2">
					<TimeSelect
						label="시작 시간"
						value={draft.startTime}
						onChange={(startTime) => setDraft((current) => ({ ...current, startTime }))}
					/>
					<span aria-hidden="true" className="text-gray-400">
						–
					</span>
					<TimeSelect
						label="끝 시간"
						value={draft.endTime}
						onChange={(endTime) => setDraft((current) => ({ ...current, endTime }))}
					/>
				</div>
				{visibleError ? (
					<p role="alert" className="text-caption1 font-medium text-[#F04452]">
						{visibleError}
					</p>
				) : null}
			</fieldset>

			<label className="flex flex-col gap-2">
				<span className="text-body2 font-semibold text-gray-700">메모 (선택)</span>
				<input
					value={draft.memo}
					maxLength={AVAILABLE_TIME_MEMO_MAX_LENGTH}
					onChange={(event) => setDraft((current) => ({ ...current, memo: event.target.value }))}
					placeholder="예: 세션 끝나고"
					className="h-12 rounded-xl border border-gray-200 px-4 text-body1 text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none"
				/>
			</label>

			<button
				type="button"
				disabled={Boolean(error)}
				onClick={handleConfirm}
				className="h-12 cursor-pointer rounded-xl bg-gray-900 text-body1 font-semibold text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
			>
				선택 완료
			</button>
		</div>
	);
};

const TimeSelect = ({
	label,
	value,
	onChange,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
}) => (
	<span className="relative flex h-12 flex-1 items-center gap-2 rounded-xl border border-gray-200 px-3">
		<ClockIcon aria-hidden="true" className="shrink-0 text-gray-500" />
		<select
			aria-label={label}
			value={value}
			onChange={(event) => onChange(event.target.value)}
			className="w-full cursor-pointer appearance-none bg-transparent text-body1 font-semibold text-gray-900 focus:outline-none"
		>
			{TIME_OPTIONS.map((time) => (
				<option key={time} value={time}>
					{time}
				</option>
			))}
		</select>
		<ChevronDownSmallIcon
			aria-hidden="true"
			className="pointer-events-none shrink-0 text-gray-400"
		/>
	</span>
);
