import { expect, fn, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { NotificationScreen } from '../_components/notification-screen';
import { MOCK_NOTIFICATION_NOW, MOCK_NOTIFICATIONS } from '../_lib/mock-notification';

const meta = preview.meta({
	title: 'Cases/커피챗/알림',
	component: NotificationScreen,
	args: { notifications: MOCK_NOTIFICATIONS, now: MOCK_NOTIFICATION_NOW, onRead: fn() },
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/notifications' } } },
	render: (args, { id }) => <NotificationScreen key={id} {...args} />,
});

export const Default = meta.story({
	name: '알림 목록',
	parameters: {
		caseConditions: [
			'최신순으로 쌓고 오늘 · 이전으로 나눠요. 전체 · 받음 · 보냄 · 리마인드 칩으로 거를 수 있어요.',
			'모임 탭은 기획이 확정될 때까지 준비 중 토스트를 띄워요.',
			'받은 시각은 방금 · N분 전 · N시간 전 · 어제 · N일 전으로 보여줘요.',
			'안 읽은 알림은 심볼에 빨간 점을 찍고, 누르면 읽음으로 바꾸고 종류별 화면으로 가요.',
			'[응답하기]는 응답 전 신청에만 있고, 처리하면 수락함 · 거절함 · 만료됨 글자로 바뀌어요.',
			'[후기 작성]은 후기를 쓰기 전까지만 있고, 쓰면 ‘후기 완료’로 바뀌어요.',
		],
	},
});

Default.test(
	'안 읽은 알림을 누르면 읽음으로 바뀌어요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getAllByText('안 읽음')).toHaveLength(2);
		await userEvent.click(canvas.getByRole('link', { name: '최웹님이 커피챗을 신청했어요' }));
		await expect(args.onRead).toHaveBeenCalledWith(1);
		await expect(canvas.getAllByText('안 읽음')).toHaveLength(1);
	},
);

Default.test('알림 종류별로 가는 곳이 달라요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: '응답하기' })).toHaveAttribute(
		'href',
		'/coffee-chat/requests/31',
	);
	await expect(canvas.getByRole('link', { name: '후기 작성' })).toHaveAttribute(
		'href',
		'/coffee-chat/33/review',
	);
	await expect(
		canvas.getByRole('link', { name: '내일 18:30에 이서버님과 만나요' }),
	).toHaveAttribute('href', '/coffee-chat/34/talk-menu');
	await expect(canvas.getByText('거절함')).toBeInTheDocument();
	await expect(canvas.getByText('후기 완료')).toBeInTheDocument();
});

Default.test(
	'리마인드 칩을 누르면 리마인드 · 후기 알림만 보여요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '리마인드' }));
		await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
		await expect(canvas.queryByText('최웹님이 커피챗을 신청했어요')).not.toBeInTheDocument();
	},
);

export const Empty = meta.story({
	name: '알림 없음',
	args: { notifications: [] },
	parameters: { caseConditions: ['알림이 없으면 ‘아직 알림이 없어요’를 보여줘요.'] },
});
