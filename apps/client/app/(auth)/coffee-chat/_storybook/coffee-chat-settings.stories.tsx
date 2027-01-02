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
		onSaveOpen: fn(async () => {}),
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/settings' } } },
	render: (args, { id }) => <CoffeeChatSettingsScreen key={id} {...args} />,
});

export const Default = meta.story({
	name: '열어둔 상태',
	parameters: {
		caseConditions: [
			'열어두기를 켜면 커피챗 홈 열어둔 디퍼 목록에 내가 보여요. 토글은 누르는 즉시 저장하고, 실패하면 되돌려요.',
			'가능한 시간은 [+ 추가] 시트에서 요일 · 시간 · 메모를 골라 넣고, X로 지워요.',
			'[내 명함 미리보기]를 누르면 다른 디퍼에게 보이는 내 명함으로 가요.',
			'관심사는 한 줄씩 입력해 [추가]하면 태그로 쌓이고 X로 지워요. 빈 값과 이미 있는 관심사는 추가할 수 없어요.',
			'[완료]를 누르면 가능한 시간과 관심사를 한 번에 저장하고 내 커피챗으로 돌아가요.',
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
		await expect(args.onSaveOpen).toHaveBeenCalledWith(false);
		await userEvent.click(canvas.getByRole('button', { name: '완료' }));
		await waitFor(() =>
			expect(args.onSave).toHaveBeenCalledWith({
				availableTimes: [],
				interests: ['포트폴리오', '사이드 프로젝트'],
			}),
		);
		await waitFor(() => expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat/my'));
	},
);

Default.test('관심사를 추가하고 지울 수 있어요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const input = canvas.getByRole('textbox', { name: '관심사 입력' });
	const list = () => within(canvas.getByRole('list', { name: '추가한 관심사' }));

	await userEvent.click(canvas.getByRole('button', { name: '추가' }));
	await expect(canvas.getByRole('alert')).toHaveTextContent('관심사를 입력해주세요.');

	await userEvent.type(input, ' 포트폴리오 {Enter}');
	await expect(canvas.getByRole('alert')).toHaveTextContent('이미 추가한 관심사예요.');

	await userEvent.clear(input);
	await userEvent.type(input, '커리어{Enter}');
	await expect(list().getByText('커리어')).toBeVisible();
	await expect(input).toHaveValue('');

	await userEvent.click(canvas.getByRole('button', { name: '포트폴리오 지우기' }));
	await expect(list().queryByText('포트폴리오')).toBeNull();
});

export const OpenSaveFailed = meta.story({
	name: '열어두기 저장 실패',
	args: {
		onSaveOpen: fn(async () => {
			throw new Error('저장 실패');
		}),
	},
	parameters: { caseConditions: ['열어두기를 저장하지 못하면 토글을 이전 값으로 되돌려요.'] },
});

OpenSaveFailed.test(
	'저장하지 못하면 토글이 되돌아가요',
	async ({ args, canvasElement, userEvent }) => {
		const toggle = within(canvasElement).getByRole('switch', { name: '커피챗 열어두기' });
		await userEvent.click(toggle);
		await expect(args.onSaveOpen).toHaveBeenCalledWith(false);
		await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'true'));
	},
);

export const Closed = meta.story({
	name: '닫아둔 상태',
	args: { initialSettings: { isOpen: false, availableTimes: [], interests: [] } },
	parameters: { caseConditions: ['닫아두면 가능한 시간이 없어도 저장할 수 있어요.'] },
});
