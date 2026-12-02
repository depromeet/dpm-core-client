'use client';

import { useState } from 'react';
import {
	Button,
	Drawer,
	DrawerClose,
	DrawerContent,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
	IconButton,
	Txt,
} from '@depromeet/dpm-system';

import { ChevronDown, Close, RotateCw } from '@/shared/components/icons';
import { cn } from '@/shared/utils';

import { memberPartOptions, memberTeamOptions } from '../_data/member';

const memberFilters = {
	team: { label: '팀별', options: memberTeamOptions, gap: 'gap-1.5' },
	part: { label: '파트별', options: memberPartOptions, gap: 'gap-2' },
};

const focusRing =
	'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong';

export type MemberFilterKind = keyof typeof memberFilters;

export interface MemberFilterValue {
	values: string[];
	isMyTeamOnly: boolean;
}

interface MemberFilterProps {
	kind: MemberFilterKind;
	value: MemberFilterValue;
	onApply: (value: MemberFilterValue) => void;
}

interface FilterChipProps {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}

export function MemberFilter({ kind, value, onApply }: MemberFilterProps) {
	const [isOpen, setIsOpen] = useState(false);
	const [draft, setDraft] = useState(value);

	const { label, options, gap } = memberFilters[kind];
	const isApplied = value.values.length > 0 || value.isMyTeamOnly;

	const handleOpenChange = (open: boolean) => {
		if (open) {
			setDraft(value);
		}
		setIsOpen(open);
	};

	const handleOptionChange = (option: string, checked: boolean) => {
		setDraft((previous) => ({
			...previous,
			values: checked
				? [...previous.values, option]
				: previous.values.filter((item) => item !== option),
		}));
	};

	const handleApply = () => {
		onApply(draft);
		setIsOpen(false);
	};

	return (
		<Drawer open={isOpen} onOpenChange={handleOpenChange}>
			<DrawerTrigger asChild>
				<button
					type="button"
					className={cn(
						'flex h-10 items-center gap-1 rounded-lg border px-4',
						isApplied
							? 'border-primary-normal text-primary-normal'
							: 'border-line-subtle text-label-assistive',
						focusRing,
					)}
				>
					<Txt as="span" variant="body2" weight={isApplied ? 'semibold' : 'medium'}>
						{label}
					</Txt>
					<ChevronDown className="text-label-assistive" />
				</button>
			</DrawerTrigger>
			<DrawerContent aria-describedby={undefined} className="pb-safe-area-bottom mx-auto max-w-lg">
				<DrawerHeader
					showCloseButton={false}
					className="h-16 flex-row items-center justify-between px-5 pt-0"
				>
					<DrawerTitle>{label}</DrawerTitle>
					<DrawerClose asChild>
						<IconButton
							type="button"
							label="닫기"
							variant="ghost"
							size="sm"
							icon={<Close className="text-label-assistive" />}
						/>
					</DrawerClose>
				</DrawerHeader>
				<div className={cn('flex flex-wrap px-5 pb-4', gap)}>
					<FilterChip
						label="내 팀만 보기"
						checked={draft.isMyTeamOnly}
						onChange={(isMyTeamOnly) => setDraft((previous) => ({ ...previous, isMyTeamOnly }))}
					/>
					{options.map((option) => (
						<FilterChip
							key={option}
							label={option}
							checked={draft.values.includes(option)}
							onChange={(checked) => handleOptionChange(option, checked)}
						/>
					))}
				</div>
				<DrawerFooter className="flex-row px-5">
					<IconButton
						type="button"
						label="필터 초기화"
						className="rounded-md bg-background-strong hover:bg-background-heavy"
						icon={<RotateCw className="text-label-assistive" />}
						onClick={() => setDraft({ values: [], isMyTeamOnly: false })}
					/>
					<Button
						type="button"
						variant="secondary"
						className={cn('min-w-0 flex-1', focusRing)}
						onClick={handleApply}
					>
						적용하기
					</Button>
				</DrawerFooter>
			</DrawerContent>
		</Drawer>
	);
}

function FilterChip({ label, checked, onChange }: FilterChipProps) {
	return (
		<label className="cursor-pointer">
			<input
				type="checkbox"
				className="peer sr-only"
				checked={checked}
				onChange={(event) => onChange(event.currentTarget.checked)}
			/>
			<Txt
				as="span"
				variant="body2"
				weight={checked ? 'semibold' : 'medium'}
				className={cn(
					'flex h-7 items-center rounded-full border px-3 whitespace-nowrap peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-strong',
					checked
						? 'border-primary-normal text-primary-normal'
						: 'border-line-normal text-label-assistive',
				)}
			>
				{label}
			</Txt>
		</label>
	);
}
