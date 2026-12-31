import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ReceivedRequestScreen } from '../_components/received-request-screen';
import { createMockReceivedRequest } from '../_lib/mock-received-request';

const meta = preview.meta({
	title: 'Cases/커피챗/받은 신청',
	component: ReceivedRequestScreen,
	args: {
		request: createMockReceivedRequest(),
		onAccept: fn(async () => {
			await new Promise((resolve) => setTimeout(resolve, 300));
		}),
		onReject: fn(async () => {
			await new Promise((resolve) => setTimeout(resolve, 300));
		}),
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/requests/21' } } },
	render: (args, { id }) => <ReceivedRequestScreen key={id} {...args} />,
});

export const Pending = meta.story({
	name: '응답 전',
	parameters: {
		caseConditions: [
			'신청자 명함을 누르면 신청자 명함으로 가요.',
			'만날 시간을 하나 골라야 [수락하기]가 켜지고, 수락하면 커피챗 홈에서 ‘커피챗을 수락했어요.’를 보여줘요.',
			'답장 기한까지 남은 시간을 1초마다 줄여 보여주고, 0이 되면 만료 상태로 바뀌어요.',
			'[거절하기]를 누르면 거절 시트가 열려요. 이유를 고르지 않아도 거절할 수 있어요.',
		],
	},
});

export const AlreadyCountered = meta.story({
	name: '다른 시간을 이미 제안함',
	args: { request: createMockReceivedRequest({ canCounterPropose: false }) },
	parameters: {
		caseConditions: ['다른 시간은 한 번만 제안할 수 있어서 [다른 시간 제안하기]를 숨겨요.'],
	},
});

export const Expired = meta.story({
	name: '만료',
	args: {
		request: createMockReceivedRequest({
			status: 'EXPIRED',
			respondBy: '2026-11-20T18:00:00+09:00',
		}),
	},
	parameters: {
		caseConditions: ['답장 기한이 지나면 ‘만료된 신청이에요’를 보여주고 버튼을 꺼요.'],
	},
});

export const Canceled = meta.story({
	name: '신청자가 취소함',
	args: { request: createMockReceivedRequest({ status: 'CANCELED' }) },
	parameters: { caseConditions: ['신청자가 취소하면 ‘취소된 신청이에요’를 보여주고 버튼을 꺼요.'] },
});

Pending.test('시간을 고르고 수락하면 홈으로 가요', async ({ args, canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const acceptButton = canvas.getByRole('button', { name: '수락하기' });
	await expect(acceptButton).toBeDisabled();
	await expect(await canvas.findByRole('timer')).toHaveTextContent(/^\d{2}:\d{2}$/);

	await userEvent.click(canvas.getByRole('radio', { name: '11월 28일 (토) 18:30' }));
	await userEvent.dblClick(acceptButton);
	await waitFor(() =>
		expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat?toast=accepted'),
	);
	await expect(args.onAccept).toHaveBeenCalledTimes(1);
	await expect(args.onAccept).toHaveBeenCalledWith({
		coffeeChatId: 21,
		selection: { date: '2026-11-28', time: '18:30' },
	});
});

Pending.test('신청자 명함과 다른 시간 제안으로 갈 수 있어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: '이서버님 명함 보기' })).toHaveAttribute(
		'href',
		'/coffee-chat/dippers/1002',
	);
	await expect(canvas.getByRole('link', { name: '다른 시간 제안하기' })).toHaveAttribute(
		'href',
		'/coffee-chat/requests/21/counter',
	);
});

AlreadyCountered.test('이미 제안했으면 다른 시간 제안을 숨겨요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.queryByRole('link', { name: '다른 시간 제안하기' })).toBeNull();
});

Expired.test('만료된 신청은 응답할 수 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('만료된 신청이에요')).toBeVisible();
	await expect(canvas.getByRole('button', { name: '거절하기' })).toBeDisabled();
	await expect(canvas.getByRole('button', { name: '수락하기' })).toBeDisabled();
	await expect(canvas.getByRole('radio', { name: '11월 28일 (토) 18:30' })).toBeDisabled();
	await expect(canvas.queryByRole('link', { name: '다른 시간 제안하기' })).toBeNull();
});

Canceled.test('취소된 신청은 응답할 수 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('취소된 신청이에요')).toBeVisible();
	await expect(canvas.getByRole('button', { name: '수락하기' })).toBeDisabled();
});

Pending.test('이유를 골라 거절하면 홈으로 가요', async ({ args, canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const screen = within(canvasElement.ownerDocument.body);
	await userEvent.click(canvas.getByRole('button', { name: '거절하기' }));
	await expect(await screen.findByText('이서버님의 신청을 거절할까요?')).toBeVisible();

	await userEvent.click(screen.getByRole('radio', { name: '지금은 여유가 없어요' }));
	const dialog = within(screen.getByRole('dialog'));
	await userEvent.click(dialog.getByRole('button', { name: '거절하기' }));
	await waitFor(() =>
		expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat?toast=rejected'),
	);
	await expect(args.onReject).toHaveBeenCalledWith({
		coffeeChatId: 21,
		reason: 'NO_TIME',
		customReason: null,
	});
});

Pending.test(
	'직접 입력을 고르면 이유를 적어야 거절할 수 있어요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const screen = within(canvasElement.ownerDocument.body);
		await userEvent.click(canvas.getByRole('button', { name: '거절하기' }));
		await userEvent.click(await screen.findByRole('radio', { name: '직접 입력' }));
		const dialog = within(screen.getByRole('dialog'));
		const confirmButton = dialog.getByRole('button', { name: '거절하기' });
		await expect(confirmButton).toBeDisabled();

		await userEvent.type(dialog.getByLabelText('거절 이유 직접 입력'), '  이번 달은 바빠요  ');
		await expect(confirmButton).toBeEnabled();
		await userEvent.click(confirmButton);
		await waitFor(() =>
			expect(args.onReject).toHaveBeenCalledWith({
				coffeeChatId: 21,
				reason: 'CUSTOM',
				customReason: '이번 달은 바빠요',
			}),
		);
	},
);
