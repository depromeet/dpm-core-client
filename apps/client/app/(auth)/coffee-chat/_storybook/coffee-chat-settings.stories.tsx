import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, fn, screen, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatSettingsScreen } from '../_components/coffee-chat-settings-screen';
import { MOCK_COFFEE_CHAT_SETTINGS } from '../_lib/mock-coffee-chat-settings';

const meta = preview.meta({
	title: 'Cases/커피챗/커피챗 설정',
	component: CoffeeChatSettingsScreen,
	args: {
		initialSettings: MOCK_COFFEE_CHAT_SETTINGS,
		onSave: fn(async () => {
			await new Promise((resolve) => setTimeout(resolve, 200));
		}),
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/settings' } } },
	render: (args, { id }) => <CoffeeChatSettingsScreen key={id} {...args} />,
});

export const Default = meta.story({
	name: '열어둔 상태',
	parameters: {
		caseConditions: [
			'열어두기를 켜면 커피챗 홈 열어둔 디퍼 목록에 내가 보여요.',
			'가능한 시간은 [+ 추가] 시트에서 요일 · 시간 · 메모를 골라 넣고, X로 지워요.',
			'[내 명함 미리보기]를 누르면 다른 디퍼에게 보이는 내 명함으로 가요.',
			'[완료]를 누르면 저장하고 내 커피챗으로 돌아가요.',
		],
	},
});

Default.test('가능한 시간을 추가하면 목록에 보여요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: '+ 추가' }));
	const confirmButton = await screen.findByRole('button', { name: '선택 완료' });
	await expect(confirmButton).toBeDisabled();
	await userEvent.click(screen.getByRole('button', { name: '일' }));
	await userEvent.selectOptions(screen.getByRole('combobox', { name: '끝 시간' }), '18:00');
	await expect(screen.getByRole('alert')).toHaveTextContent('끝나는 시간을');
	await userEvent.selectOptions(screen.getByRole('combobox', { name: '끝 시간' }), '23:00');
	await userEvent.type(screen.getByPlaceholderText('예: 세션 끝나고'), '저녁');
	await userEvent.click(confirmButton);
	await waitFor(() => expect(canvas.getByText('저녁 19:00 – 23:00')).toBeInTheDocument());
});

Default.test(
	'열어둔 채로 시간을 모두 지우면 저장할 수 없어요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '평일 19:00 – 22:00 지우기' }));
		await userEvent.click(
			canvas.getByRole('button', { name: '토 세션 끝나고 18:00 – 21:00 지우기' }),
		);
		await expect(canvas.getByRole('button', { name: '완료' })).toBeDisabled();
		await userEvent.click(canvas.getByRole('switch', { name: '커피챗 열어두기' }));
		await userEvent.click(canvas.getByRole('button', { name: '완료' }));
		await waitFor(() =>
			expect(args.onSave).toHaveBeenCalledWith({ isOpen: false, availableTimes: [] }),
		);
		await waitFor(() => expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat/my'));
	},
);

export const Closed = meta.story({
	name: '닫아둔 상태',
	args: { initialSettings: { isOpen: false, availableTimes: [] } },
	parameters: { caseConditions: ['닫아두면 가능한 시간이 없어도 저장할 수 있어요.'] },
});
