import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { NotificationScreen } from '../_components/notification-screen';
import { MOCK_NOTIFICATION_NOW, MOCK_NOTIFICATIONS } from '../_lib/mock-notification';

const meta = preview.meta({
	title: 'Cases/커피챗/알림',
	component: NotificationScreen,
	args: {
		notifications: MOCK_NOTIFICATIONS,
		now: MOCK_NOTIFICATION_NOW,
		onRead: fn(),
		onSendNudge: fn(async () => {}),
	},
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
			'신청 도착 · 콕 찌르기 · 응답 리마인드 알림의 [응답하기], 다른 시간 제안 알림의 [확인하기]는 응답 전에만 있고, 처리하면 수락함 · 거절함 · 만료됨 글자로 바뀌어요.',
			'‘아직 응답이 없어요’ 알림의 [콕 찌르기]는 신청 1건당 1번만 보낼 수 있어요. 보내면 ‘콕 찔렀어요’로 바뀌고 꺼져요.',
			'확정은 내 커피챗, 만남 리마인드는 오늘의 토크 메뉴, 거절 · 기한 만료는 커피챗 홈, 취소는 지난 커피챗으로 가요.',
			'[후기 작성]은 후기를 쓰기 전까지만 있고, 쓰면 ‘후기 완료’, 작성 기한이 지나면 ‘기한이 지났어요’로 바뀌어요.',
		],
	},
});

Default.test(
	'안 읽은 알림을 누르면 읽음으로 바뀌어요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getAllByText('안 읽음')).toHaveLength(3);
		await userEvent.click(canvas.getByRole('link', { name: '최웹님이 커피챗을 신청했어요' }));
		await expect(args.onRead).toHaveBeenCalledWith(1);
		await expect(canvas.getAllByText('안 읽음')).toHaveLength(2);
	},
);

Default.test('알림 종류별로 가는 곳이 달라요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const respondHrefs = canvas
		.getAllByRole('link', { name: '응답하기' })
		.map((link) => link.getAttribute('href'));
	await expect(respondHrefs).toEqual(['/coffee-chat/requests/31', '/coffee-chat/requests/32']);
	await expect(canvas.getByRole('link', { name: '확인하기' })).toHaveAttribute(
		'href',
		'/coffee-chat/requests/34',
	);
	await expect(
		canvas.getByRole('link', { name: '이서버님이 커피챗을 취소했어요' }),
	).toHaveAttribute('href', '/coffee-chat/my?tab=history');
	await expect(canvas.getByRole('link', { name: '이서버님과 커피챗이 잡혔어요' })).toHaveAttribute(
		'href',
		'/coffee-chat/my',
	);
	await expect(canvas.getByText('수락함')).toBeInTheDocument();
	await expect(canvas.getByText('기한이 지났어요')).toBeInTheDocument();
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
		await expect(canvas.getAllByRole('listitem')).toHaveLength(4);
		await expect(canvas.queryByText('최웹님이 커피챗을 신청했어요')).not.toBeInTheDocument();
	},
);

Default.test(
	'[콕 찌르기]를 누르면 ‘콕 찔렀어요’로 바뀌고 다시 누를 수 없어요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '콕 찌르기' }));
		await expect(args.onSendNudge).toHaveBeenCalledWith(9);
		await expect(canvas.getByRole('button', { name: '콕 찔렀어요' })).toBeDisabled();
	},
);

export const NudgeFailed = meta.story({
	name: '콕 찌르기 실패',
	args: {
		onSendNudge: fn(async () => {
			throw new Error('콕 찌르기 실패');
		}),
	},
	parameters: { caseConditions: ['콕 찌르기를 보내지 못하면 버튼을 되돌리고 토스트로 알려요.'] },
});

NudgeFailed.test(
	'보내지 못하면 다시 누를 수 있어요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '콕 찌르기' }));
		await expect(args.onSendNudge).toHaveBeenCalledWith(9);
		await waitFor(() => expect(canvas.getByRole('button', { name: '콕 찌르기' })).toBeEnabled());
	},
);

export const Empty = meta.story({
	name: '알림 없음',
	args: { notifications: [] },
	parameters: { caseConditions: ['알림이 없으면 ‘아직 알림이 없어요’를 보여줘요.'] },
});
