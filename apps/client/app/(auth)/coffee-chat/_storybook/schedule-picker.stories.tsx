import { useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { SchedulePickerSheet } from '../_components/schedule-picker-sheet';
import { type CoffeeChatScheduleSelection, formatScheduleDate } from '../_lib/apply-schedule';
import { MOCK_SLOT_CALENDAR } from '../_lib/mock-apply-schedule';

interface SchedulePickerCaseProps {
	initialValue: CoffeeChatScheduleSelection | null;
	excludedSelection: CoffeeChatScheduleSelection | null;
	onConfirm: (selection: CoffeeChatScheduleSelection) => void;
}

/** 2/2 일정 화면 대신 시트를 여는 버튼과 고른 값을 보여줘요. */
const SchedulePickerCase = ({
	initialValue,
	excludedSelection,
	onConfirm,
}: SchedulePickerCaseProps) => {
	const [open, setOpen] = useState(true);
	const [value, setValue] = useState(initialValue);

	return (
		<div className="flex h-dvh flex-col gap-3 bg-white p-5">
			<button
				type="button"
				onClick={() => setOpen(true)}
				className="h-12 rounded-xl border border-gray-200 px-4 text-left text-body1 font-medium text-gray-800"
			>
				{value ? `${formatScheduleDate(value.date)} ${value.time}` : '날짜 · 시간 고르기'}
			</button>
			<SchedulePickerSheet
				open={open}
				onOpenChange={setOpen}
				partnerName="김디자"
				calendar={MOCK_SLOT_CALENDAR}
				value={value}
				excludedSelections={[excludedSelection]}
				onConfirm={(selection) => {
					setValue(selection);
					onConfirm(selection);
				}}
			/>
		</div>
	);
};

const meta = preview.meta({
	title: 'Cases/커피챗/날짜 및 시간 선택 시트',
	component: SchedulePickerCase,
	args: { initialValue: null, excludedSelection: null, onConfirm: fn() },
	render: (args, { id }) => <SchedulePickerCase key={id} {...args} />,
});

export const Default = meta.story({
	name: '처음 · 달력만',
	parameters: {
		caseConditions: [
			'처음에는 달력만 보여주고, 날짜만 고르면 [선택 완료]가 꺼져 있어요.',
			'지난 날과 상대가 만날 수 없는 요일은 흐리게 보여주고 누를 수 없어요.',
			'날짜를 고르면 같은 시트 아래에 그 날의 시간 칩이 열려요. 날짜를 바꾸면 고른 시간은 지워요.',
			'시간 칩은 30분 단위로 상대 시간대 안에서만 보여주고, 이미 확정된 시간은 꺼져 있어요.',
		],
	},
});

export const Selected = meta.story({
	name: '고른 값으로 다시 열기',
	args: { initialValue: { date: '2026-11-28', time: '18:30' } },
	parameters: {
		caseConditions: ['채운 칸을 다시 누르면 고른 날짜 · 시간이 선택된 채로 시트가 열려요.'],
	},
});

export const ExcludedSelection = meta.story({
	name: '다른 제안과 같은 일시',
	args: {
		initialValue: { date: '2026-11-28', time: '18:30' },
		excludedSelection: { date: '2026-11-28', time: '19:00' },
	},
	parameters: { caseConditions: ['제안 1 · 2는 같은 일시를 고를 수 없어요.'] },
});

Default.test(
	'날짜와 시간을 고르면 선택값을 넘기고 시트를 닫아요',
	async ({ args, canvasElement, userEvent }) => {
		const screen = within(canvasElement.ownerDocument.body);
		const confirmButton = await screen.findByRole('button', { name: '선택 완료' });
		await expect(confirmButton).toBeDisabled();
		await expect(screen.queryByRole('heading', { name: '시간' })).toBeNull();

		await userEvent.click(screen.getByRole('button', { name: '11월 28일 (토)' }));
		await expect(screen.getByRole('heading', { name: '시간' })).toBeVisible();
		await expect(screen.getByText('11월 28일 (토) · 18:00 – 21:00 사이')).toBeVisible();
		await expect(confirmButton).toBeDisabled();
		await expect(screen.getByRole('button', { name: '19:30' })).toBeDisabled();

		await userEvent.click(screen.getByRole('button', { name: '18:30' }));
		await userEvent.click(confirmButton);
		await expect(args.onConfirm).toHaveBeenCalledWith({ date: '2026-11-28', time: '18:30' });
		await waitFor(() => expect(screen.queryByRole('button', { name: '선택 완료' })).toBeNull());
	},
);

Default.test('지난 날과 만날 수 없는 요일은 고를 수 없어요', async ({ canvasElement }) => {
	const screen = within(canvasElement.ownerDocument.body);
	await expect(await screen.findByRole('button', { name: '11월 25일 (수)' })).toBeDisabled();
	await expect(screen.getByRole('button', { name: '11월 29일 (일)' })).toBeDisabled();
	await expect(screen.getByRole('button', { name: '11월 26일 (목)' })).toBeEnabled();
});

ExcludedSelection.test('다른 제안과 같은 시간은 고를 수 없어요', async ({ canvasElement }) => {
	const screen = within(canvasElement.ownerDocument.body);
	await expect(await screen.findByRole('button', { name: '19:00' })).toBeDisabled();
	await expect(screen.getByRole('button', { name: '18:30' })).toHaveAttribute(
		'aria-pressed',
		'true',
	);
});
