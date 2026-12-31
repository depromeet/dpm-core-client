import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ApplyFlowProvider } from '../_components/apply-flow-provider';
import { ApplyScheduleScreen } from '../_components/apply-schedule-screen';
import { EMPTY_APPLY_DRAFT } from '../_lib/apply';
import { MOCK_APPLY_DRAFT, MOCK_APPLY_PARTNER } from '../_lib/mock-apply';

const partner = MOCK_APPLY_PARTNER;

const meta = preview.meta({
	title: 'Cases/커피챗/신청 2 일정',
	component: ApplyScheduleScreen,
	args: {
		partner,
		initialDraft: { ...EMPTY_APPLY_DRAFT, story: MOCK_APPLY_DRAFT.story },
	},
	parameters: {
		nextjs: {
			navigation: { pathname: `/coffee-chat/dippers/${partner.memberId}/apply/schedule` },
		},
	},
	render: ({ initialDraft, partner: storyPartner }, { id }) => (
		<ApplyFlowProvider key={id} partner={storyPartner} initialDraft={initialDraft}>
			<ApplyScheduleScreen />
		</ApplyFlowProvider>
	),
});

export const Empty = meta.story({
	name: '처음',
	parameters: {
		caseConditions: [
			'상대가 가능한 시간을 위에 안내하고, 제안 1 · 2의 날짜 · 시간 칸을 누르면 날짜 및 시간 시트가 열려요.',
			'제안 1 · 2는 같은 일시를 고를 수 없어요.',
			'제안 2개와 장소를 다 채워야 [다음]이 켜져요.',
		],
	},
});

export const Filled = meta.story({
	name: '고른 뒤',
	args: { initialDraft: MOCK_APPLY_DRAFT },
	parameters: {
		caseConditions: ['채운 칸을 다시 누르면 고른 값이 선택된 채로 시트가 열려서 고칠 수 있어요.'],
	},
});

Empty.test('제안 2개와 장소를 채우면 3/3으로 가요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const screen = within(canvasElement.ownerDocument.body);
	const nextButton = canvas.getByRole('button', { name: '다음' });
	await expect(nextButton).toBeDisabled();

	await userEvent.click(canvas.getByRole('button', { name: /제안 1 날짜/ }));
	await userEvent.click(await screen.findByRole('button', { name: '11월 28일 (토)' }));
	await userEvent.click(screen.getByRole('button', { name: '18:30' }));
	await userEvent.click(screen.getByRole('button', { name: '선택 완료' }));
	await waitFor(() =>
		expect(canvas.getByRole('button', { name: /제안 1 날짜, 11월 28일 \(토\)/ })).toBeVisible(),
	);
	await expect(canvas.getByRole('button', { name: '제안 1 시간, 18:30' })).toBeVisible();

	await userEvent.click(canvas.getByRole('button', { name: /제안 2 시간/ }));
	await userEvent.click(await screen.findByRole('button', { name: '11월 28일 (토)' }));
	await expect(screen.getByRole('button', { name: '18:30' })).toBeDisabled();
	await userEvent.click(screen.getByRole('button', { name: '19:00' }));
	await userEvent.click(screen.getByRole('button', { name: '선택 완료' }));
	await waitFor(() =>
		expect(canvas.getByRole('button', { name: '제안 2 시간, 19:00' })).toBeVisible(),
	);
	await expect(nextButton).toBeDisabled();

	await userEvent.click(canvas.getByRole('button', { name: '장소' }));
	await userEvent.type(await screen.findByRole('searchbox', { name: '장소 이름' }), '강남역');
	await userEvent.click(screen.getByRole('button', { name: /강남역 2번 출구/ }));
	await waitFor(() => expect(screen.queryByRole('searchbox', { name: '장소 이름' })).toBeNull());
	await userEvent.click(await canvas.findByRole('button', { name: '다음' }));
	await expect(getRouter().push).toHaveBeenCalledWith(
		`/coffee-chat/dippers/${partner.memberId}/apply/open-chat`,
	);
});

export const InsufficientSlots = meta.story({
	name: '가능한 시간 부족',
	args: {
		partner: {
			...partner,
			slotCalendar: { ...partner.slotCalendar, availableDays: [] },
		},
	},
});

InsufficientSlots.test('시간이 부족하면 안내하고 다음 단계를 막아요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('status')).toHaveTextContent(
		'제안할 수 있는 시간이 2개 미만이에요.',
	);
	await expect(canvas.getByRole('button', { name: /제안 1 날짜/ })).toBeDisabled();
	await expect(canvas.getByRole('button', { name: '다음' })).toBeDisabled();
});

Filled.test(
	'검색 결과가 없으면 입력한 이름으로 장소를 등록해요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const screen = within(canvasElement.ownerDocument.body);
		await userEvent.click(canvas.getByRole('button', { name: '장소' }));
		const input = await screen.findByRole('searchbox', { name: '장소 이름' });
		await userEvent.clear(input);
		await userEvent.type(input, '작업실 앞 카페');
		await expect(screen.getByRole('status')).toHaveTextContent('검색 결과가 없어요.');
		await userEvent.click(screen.getByRole('button', { name: /입력한 이름으로 등록/ }));
		await waitFor(() => expect(screen.queryByRole('searchbox', { name: '장소 이름' })).toBeNull());
		await expect(await canvas.findByRole('button', { name: '장소' })).toHaveTextContent(
			'작업실 앞 카페',
		);
	},
);
