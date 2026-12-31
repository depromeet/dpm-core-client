'use client';

import type { ReactNode } from 'react';
import { cn } from '@dpm-core/utils/cn';

import { CalendarIcon, ChevronDownSmallIcon, ClockIcon } from '@/components/coffee-chat/icons';

import { type CoffeeChatScheduleSelection, formatScheduleDate } from '../_lib/apply-schedule';

/** 제안 하나 · 날짜 칸과 시간 칸 모두 같은 날짜 및 시간 시트를 열어요. */
export const ProposalField = ({
	label,
	value,
	disabled = false,
	describedBy,
	onOpen,
}: {
	label: string;
	value: CoffeeChatScheduleSelection | null;
	describedBy: string;
	disabled?: boolean;
	onOpen: () => void;
}) => (
	<fieldset disabled={disabled} className="flex flex-col gap-2">
		<legend className="mb-2 text-body2 font-semibold text-gray-600">{label}</legend>
		<div className="flex gap-2.5">
			<SelectField
				icon={<CalendarIcon />}
				value={value ? formatScheduleDate(value.date) : null}
				placeholder="날짜"
				ariaLabel={`${label} 날짜`}
				describedBy={describedBy}
				onClick={onOpen}
				className="flex-[194]"
			/>
			<SelectField
				icon={<ClockIcon className="size-[18px]" />}
				value={value?.time ?? null}
				placeholder="시간"
				ariaLabel={`${label} 시간`}
				describedBy={describedBy}
				onClick={onOpen}
				className="flex-[131]"
			/>
		</div>
	</fieldset>
);

const SelectField = ({
	icon,
	value,
	placeholder,
	ariaLabel,
	describedBy,
	onClick,
	className,
}: {
	icon: ReactNode;
	value: string | null;
	placeholder: string;
	ariaLabel: string;
	describedBy: string;
	onClick: () => void;
	className?: string;
}) => (
	<button
		type="button"
		aria-label={`${ariaLabel}, ${value ?? '고르지 않음'}`}
		aria-describedby={describedBy}
		aria-haspopup="dialog"
		onClick={onClick}
		className={cn(
			'flex h-12 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white pr-3 pl-3.5 text-left text-gray-500 disabled:cursor-not-allowed disabled:opacity-50',
			className,
		)}
	>
		<span className="shrink-0">{icon}</span>
		<span
			className={cn(
				'min-w-0 flex-1 truncate text-body1',
				value ? 'font-semibold text-gray-900' : 'font-medium text-gray-400',
			)}
		>
			{value ?? placeholder}
		</span>
		<ChevronDownSmallIcon className="shrink-0 text-gray-400" />
	</button>
);
