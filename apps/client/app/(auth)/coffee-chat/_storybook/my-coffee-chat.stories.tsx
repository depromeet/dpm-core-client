import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { MyCoffeeChatScreen } from '../_components/my-coffee-chat-screen';
import {
	MOCK_EMPTY_MY_COFFEE_CHAT_OVERVIEW,
	MOCK_MY_COFFEE_CHAT_OVERVIEW,
} from '../_lib/mock-my-coffee-chat';

const meta = preview.meta({
	title: 'Cases/커피챗/내 커피챗',
	component: MyCoffeeChatScreen,
	args: { overview: MOCK_MY_COFFEE_CHAT_OVERVIEW },
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/my' } } },
	render: (args, { id }) => <MyCoffeeChatScreen key={id} {...args} />,
});

export const Requests = meta.story({
	name: '커피챗 신청 탭',
	parameters: {
		caseConditions: [
			'예정된 커피챗이 있으면 위에 카드로 보여주고, 없으면 영역을 숨겨요.',
			'신청 탭은 응답 전 · 기한 임박 · 응답 대기 · 다른 시간 제안(받음 · 보냄) · 확정 · 당일 상태를 보여줘요.',
			'새 소식이 있는 커피챗은 심볼에 빨간 점을 찍어요.',
			'[응답하기] · [확인하기]를 누르면 받은 신청 화면으로 가요.',
		],
	},
});

Requests.test('받음 칩을 누르면 받은 커피챗만 보여요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	await userEvent.click(canvas.getByRole('button', { name: /^받음/ }));
	const items = within(canvas.getByRole('tabpanel')).getAllByRole('listitem');
	for (const item of items) {
		await expect(within(item).getByText('받음')).toBeInTheDocument();
	}
	await waitFor(() =>
		expect(getRouter().replace).toHaveBeenCalledWith(
			'/coffee-chat/my?tab=requests&direction=received',
			{
				scroll: false,
			},
		),
	);
});

Requests.test('[응답하기]를 누르면 받은 신청 화면으로 가요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const link = canvas.getByRole('link', { name: '최웹 커피챗 응답하기' });
	await expect(link).toHaveAttribute('href', '/coffee-chat/requests/31');
});

export const DirectionFromUrl = meta.story({
	name: '받은 신청으로 바로 진입',
	args: { initialDirection: 'received' },
	parameters: {
		caseConditions: ['커피챗 홈 받은 신청 카드에서 오면 받음 칩을 고른 상태로 열어요.'],
	},
});

export const History = meta.story({
	name: '커피챗 히스토리 탭',
	args: { initialTab: 'history' },
	parameters: {
		caseConditions: [
			'만난 횟수와 작성할 후기 수를 위에 보여주고, 만난 커피챗을 월별로 묶어요.',
			'후기를 안 썼으면 [후기 작성], 썼으면 ‘완료’를 보여줘요.',
			'거절 · 기한 지남 커피챗은 ‘성사되지 않은 커피챗’에 접어 두고 흐리게 보여줘요.',
		],
	},
});

History.test(
	'성사되지 않은 커피챗을 펼치면 흐린 목록이 보여요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await expect(canvas.queryByText('응답 없음')).not.toBeInTheDocument();
		await userEvent.click(canvas.getByRole('button', { name: /성사되지 않은 커피챗/ }));
		await expect(canvas.getAllByText('응답 없음')).toHaveLength(2);
		await expect(canvas.getAllByText('거절')).toHaveLength(2);
	},
);

export const Empty = meta.story({
	name: '커피챗 없음',
	args: { overview: MOCK_EMPTY_MY_COFFEE_CHAT_OVERVIEW },
	parameters: {
		caseConditions: [
			'주고받은 신청이 없으면 빈 상태 문구를 보여주고, 예정된 커피챗 영역을 숨겨요.',
		],
	},
});

export const EmptyHistory = meta.story({
	name: '히스토리 없음',
	args: { overview: MOCK_EMPTY_MY_COFFEE_CHAT_OVERVIEW, initialTab: 'history' },
});
