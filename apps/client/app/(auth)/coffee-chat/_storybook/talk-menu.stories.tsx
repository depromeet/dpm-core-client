import { expect, fn, screen, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { TalkMenuScreen } from '../_components/talk-menu-screen';
import { createMockTalkMenu } from '../_lib/mock-talk-menu';

const meta = preview.meta({
	title: 'Cases/커피챗/오늘의 토크 메뉴',
	component: TalkMenuScreen,
	args: {
		talkMenu: createMockTalkMenu(11),
		onToggle: fn(async () => {}),
		onApplyEvent: fn(async () => {}),
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/11/talk-menu' } } },
	render: (args, { id }) => <TalkMenuScreen key={id} {...args} />,
});

export const Default = meta.story({
	name: '이야기 나누는 중',
	parameters: {
		caseConditions: [
			'메뉴 버튼을 누르면 TALKED 표시와 함께 꺼내는 곳에 음료가 쌓이고 카운터가 1 올라가요. 다시 누르면 취소해요.',
			'누르면 화면을 먼저 바꾸고, 저장에 실패하면 되돌려요.',
			'음료가 떨어지는 모션은 디자이너 작업이라 정적인 화면만 그려요.',
		],
	},
});

Default.test(
	'메뉴를 누르면 카운터가 올라가고 다시 누르면 내려가요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const counter = canvas.getByRole('status', { name: '이야기 나눈 메뉴 수' });
		await expect(counter).toHaveTextContent('04 / 09');
		const button = canvas.getByRole('button', { name: '첫 프로젝트' });
		await userEvent.click(button);
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await expect(counter).toHaveTextContent('05 / 09');
		await expect(args.onToggle).toHaveBeenCalledWith({ coffeeChatId: 11, menuId: 3, talked: true });
		await userEvent.click(button);
		await expect(counter).toHaveTextContent('04 / 09');
	},
);

export const AlmostDone = meta.story({
	name: '하나 남음',
	args: { talkMenu: createMockTalkMenu(11, { talkedMenuIds: [1, 2, 3, 4, 5, 6, 7, 8] }) },
	parameters: {
		caseConditions: ['9개를 모두 나누면 시크릿 메뉴 시트 ‘커피 기프티콘 발견!’이 열려요.'],
	},
});

AlmostDone.test(
	'9개를 모두 나누면 기프티콘 응모 시트가 열려요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '내년 목표' }));
		await expect(await screen.findByText('커피 기프티콘 발견!')).toBeInTheDocument();
		await userEvent.click(screen.getByRole('button', { name: '응모하기' }));
		await waitFor(() => expect(args.onApplyEvent).toHaveBeenCalledWith(11));
	},
);

export const SaveFailed = meta.story({
	name: '저장 실패',
	args: {
		onToggle: fn(async () => {
			throw new Error('failed');
		}),
	},
	parameters: {
		caseConditions: ['저장에 실패하면 누른 메뉴를 원래대로 되돌리고 토스트를 띄워요.'],
	},
});

SaveFailed.test('저장에 실패하면 되돌려요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const button = canvas.getByRole('button', { name: '첫 프로젝트' });
	await userEvent.click(button);
	await waitFor(() => expect(button).toHaveAttribute('aria-pressed', 'false'));
});
