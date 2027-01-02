import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CounterProposalScreen } from '../_components/counter-proposal-screen';
import { MOCK_SLOT_CALENDAR } from '../_lib/mock-apply-schedule';
import { createMockReceivedRequest } from '../_lib/mock-received-request';

const meta = preview.meta({
	title: 'Cases/커피챗/다른 시간 제안',
	component: CounterProposalScreen,
	args: {
		request: createMockReceivedRequest(),
		calendar: MOCK_SLOT_CALENDAR,
		onCounterPropose: fn(async () => {
			await new Promise((resolve) => setTimeout(resolve, 300));
		}),
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/requests/21/counter' } } },
	render: (args, { id }) => <CounterProposalScreen key={id} {...args} />,
});

export const Default = meta.story({
	name: '처음',
	parameters: {
		caseConditions: [
			'신청 2/3 일정 화면을 제안 모드로 다시 써요. 상대 가능 시간 안내와 장소 칸은 없어요.',
			'신청자가 낸 제안 1 · 2와 같은 일시, 서로 같은 일시는 고를 수 없어요.',
			'제안 2개를 다 고르면 [완료]가 켜지고, 제안하면 커피챗 홈에서 ‘새로운 시간을 제안했어요.’를 보여줘요.',
		],
	},
});

Default.test(
	'제안 2개를 고르고 완료하면 홈으로 가요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const screen = within(canvasElement.ownerDocument.body);
		const submitButton = canvas.getByRole('button', { name: '완료' });
		await expect(submitButton).toBeDisabled();

		await userEvent.click(canvas.getByRole('button', { name: /제안 1 날짜/ }));
		await userEvent.click(await screen.findByRole('button', { name: '11월 28일 (토)' }));
		// 신청자가 낸 제안 1과 같은 시간이라 고를 수 없어요.
		await expect(screen.getByRole('button', { name: '18:30' })).toBeDisabled();
		await userEvent.click(screen.getByRole('button', { name: '20:00' }));
		await userEvent.click(screen.getByRole('button', { name: '선택 완료' }));
		await waitFor(() =>
			expect(canvas.getByRole('button', { name: '제안 1 시간, 20:00' })).toBeVisible(),
		);

		await userEvent.click(canvas.getByRole('button', { name: /제안 2 날짜/ }));
		await userEvent.click(await screen.findByRole('button', { name: '11월 27일 (금)' }));
		await userEvent.click(screen.getByRole('button', { name: '19:00' }));
		await userEvent.click(screen.getByRole('button', { name: '선택 완료' }));
		await waitFor(() => expect(submitButton).toBeEnabled());
		// 시트가 닫히는 동안 화면 전체 클릭이 잠깐 막혀서, 풀린 뒤에 눌러요.
		await waitFor(() =>
			expect(canvasElement.ownerDocument.body.style.pointerEvents).not.toBe('none'),
		);

		await userEvent.click(submitButton);
		await waitFor(() =>
			expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat?toast=countered'),
		);
		await expect(args.onCounterPropose).toHaveBeenCalledWith({
			coffeeChatId: 21,
			proposals: [
				{ date: '2026-11-28', time: '20:00' },
				{ date: '2026-11-27', time: '19:00' },
			],
		});
	},
);
