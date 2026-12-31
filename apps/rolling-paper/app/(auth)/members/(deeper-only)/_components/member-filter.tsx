'use client';

import { useState } from 'react';
import { Button, IconButton, Txt } from '@depromeet/dpm-system';

import { ChevronDown, Close, RotateCw } from '@/shared/components/icons';
import {
	DrawerContent,
	Drawer,
	DrawerClose,
	DrawerFooter,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '@/shared/components/ui';
import { cn } from '@/shared/utils';

const memberFilterLabels = {
	team: '팀별',
	part: '파트별',
};

const focusRing =
	'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-strong';

type MemberFilterKind = keyof typeof memberFilterLabels;

export interface MemberFilterOption<Value> {
	value: Value;
	label: string;
}

export interface MemberFilterValue<Value> {
	values: Value[];
	isMyTeamOnly: boolean;
}

interface MemberFilterProps<Value> {
	kind: MemberFilterKind;
	options: MemberFilterOption<Value>[];
	disabled: boolean;
	value: MemberFilterValue<Value>;
	onApply: (value: MemberFilterValue<Value>) => void;
}

interface FilterChipProps {
	label: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
}

export function MemberFilter<Value extends string | number | null>({
	kind,
	options,
	disabled,
	value,
	onApply,
}: MemberFilterProps<Value>) {
	const [isOpen, setIsOpen] = useState(false);
	const [draft, setDraft] = useState(value);
	const [resetCount, setResetCount] = useState(0);

	const label = memberFilterLabels[kind];
	const hasMyTeamOption = kind === 'team';
	const isApplied = value.values.length > 0 || (hasMyTeamOption && value.isMyTeamOnly);

	const handleOpenChange = (open: boolean) => {
		if (open) {
			setDraft(value);
		}
		setIsOpen(open);
	};

	const handleOptionChange = (option: Value, checked: boolean) => {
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
		<Drawer open={isOpen} onOpenChange={handleOpenChange} repositionInputs={false}>
			<DrawerTrigger asChild>
				<button
					type="button"
					disabled={disabled}
					className={cn(
						'flex h-10 items-center gap-1 rounded-lg border px-4',
						isApplied
							? 'border-primary-normal text-primary-normal'
							: 'border-line-subtle text-label-assistive',
						focusRing,
					)}
				>
					<Txt as="span" variant="body2" weight={isApplied ? 'semibold' : 'medium'}>
						{formatAppliedLabel(kind, options, value)}
					</Txt>
					<ChevronDown className="size-3 text-label-assistive" />
				</button>
			</DrawerTrigger>
			<DrawerContent
				aria-describedby={undefined}
				className={cn(
					'mx-auto max-w-[calc(var(--container-lg)-2.5rem-var(--spacing-safe-area-left)-var(--spacing-safe-area-right))] rounded-2xl shadow-xl after:hidden',
					'[--filter-bottom-inset:calc(1.25rem+var(--spacing-safe-area-bottom))] [--initial-transform:calc(100%+var(--filter-bottom-inset))]',
					'data-[vaul-drawer-direction=bottom]:inset-x-auto data-[vaul-drawer-direction=bottom]:right-[calc(1.25rem+var(--spacing-safe-area-right)+var(--removed-body-scroll-bar-size,0px))] data-[vaul-drawer-direction=bottom]:left-[calc(1.25rem+var(--spacing-safe-area-left))]',
					'data-[vaul-drawer-direction=bottom]:bottom-(--filter-bottom-inset) data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-var(--filter-bottom-inset)-var(--spacing-safe-area-top)-1rem)]',
				)}
			>
				<DrawerHeader
					showCloseButton={false}
					className="h-16 flex-row items-center justify-between px-4 pt-0"
				>
					<DrawerTitle className="text-[18px]/[26px] font-bold">{label}</DrawerTitle>
					<DrawerClose asChild>
						<IconButton
							type="button"
							label="닫기"
							variant="ghost"
							size="sm"
							icon={<Close className="size-4 text-label-assistive" />}
						/>
					</DrawerClose>
				</DrawerHeader>
				<div className="flex shrink-0 flex-wrap gap-2 px-4 pb-4">
					{hasMyTeamOption && (
						<FilterChip
							label="내 팀만 보기"
							checked={draft.isMyTeamOnly}
							onChange={(isMyTeamOnly) => setDraft((previous) => ({ ...previous, isMyTeamOnly }))}
						/>
					)}
					{options.map(({ value: option, label: optionLabel }) => (
						<FilterChip
							key={option ?? 'unassigned'}
							label={optionLabel}
							checked={draft.values.includes(option)}
							onChange={(checked) => handleOptionChange(option, checked)}
						/>
					))}
				</div>
				<DrawerFooter className="flex-row">
					<IconButton
						type="button"
						label="필터 초기화"
						className="rounded-md bg-background-strong hover:bg-background-heavy"
						icon={
							<RotateCw
								className="size-5 text-label-assistive motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
								style={{ transform: `rotate(${resetCount}turn)` }}
							/>
						}
						onClick={() => {
							setDraft({ values: [], isMyTeamOnly: false });
							setResetCount((count) => count + 1);
						}}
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

function formatAppliedLabel<Value>(
	kind: MemberFilterKind,
	options: MemberFilterOption<Value>[],
	{ values, isMyTeamOnly }: MemberFilterValue<Value>,
) {
	const selectedLabels = [
		...(kind === 'team' && isMyTeamOnly ? ['내 팀만'] : []),
		...options.filter(({ value }) => values.includes(value)).map(({ label }) => label),
	];

	const [firstLabel] = selectedLabels;
	if (firstLabel === undefined) {
		return memberFilterLabels[kind];
	}
	if (selectedLabels.length === 1) {
		return firstLabel;
	}
	return `${firstLabel} 외 ${selectedLabels.length - 1}`;
}
