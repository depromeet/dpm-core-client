import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatScreen } from '../_components/coffee-chat-screen';
import type { CoffeeChatEventBanner } from '../_lib/coffee-chat-home';
import {
	MOCK_COFFEE_CHAT_EVENT_BANNERS,
	MOCK_COFFEE_CHAT_HOME_SUMMARY,
	mockFetchOpenDippers,
} from '../_lib/mock-coffee-chat-home';
import { QueryClientCase } from './with-query-client';

const extraBanners: CoffeeChatEventBanner[] = [
	{
		bannerId: 2,
		label: 'Event',
		title: '이번 주 커피챗 후기 남기고 쿠폰 받기',
		imageUrl: null,
		linkUrl: '/coffee-chat',
	},
	{
		bannerId: 3,
		label: 'Notice',
		title: '커피챗 가능한 시간을 등록해 주세요',
		imageUrl: null,
		linkUrl: '/coffee-chat',
	},
	{
		bannerId: 4,
		label: 'Event',
		title: '네 번째 배너는 보이지 않아요',
		imageUrl: null,
		linkUrl: '/coffee-chat',
	},
];

const meta = preview.meta({
	title: 'Cases/커피챗/홈',
	component: CoffeeChatScreen,
	args: {
		summary: MOCK_COFFEE_CHAT_HOME_SUMMARY,
		banners: MOCK_COFFEE_CHAT_EVENT_BANNERS,
		fetchOpenDippers: mockFetchOpenDippers,
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat' } } },
	render: (args, { id }) => (
		<QueryClientCase key={id}>
			<CoffeeChatScreen {...args} />
		</QueryClientCase>
	),
});

export const Default = meta.story({
	name: '커피챗 탭 · 이벤트 배너',
	parameters: {
		caseConditions: [
			'커뮤니티에서 커피챗 홈에 들어오면 커피챗 탭이 기본으로 열려요.',
			'안 읽은 알림이 있으면 알림 아이콘에 빨간 점이 보여요.',
			'노출 중인 이벤트 배너가 하나면 한 장만 보여줘요. 이미지가 없으면 기본 커피잔 그림을 써요.',
		],
	},
});

export const MultipleBanners = meta.story({
	name: '이벤트 배너 여러 개',
	args: { banners: [...MOCK_COFFEE_CHAT_EVENT_BANNERS, ...extraBanners] },
	parameters: {
		caseConditions: ['배너가 여러 개면 가로로 넘겨요. 최대 3개까지만 보여주고 나머지는 숨겨요.'],
	},
});

export const NoBannerNoNotification = meta.story({
	name: '배너 없음 · 알림 없음',
	args: {
		banners: [],
		summary: { ...MOCK_COFFEE_CHAT_HOME_SUMMARY, hasUnreadNotification: false },
	},
	parameters: {
		caseConditions: [
			'노출 중인 배너가 없으면 배너 영역을 숨겨요.',
			'안 읽은 알림이 없으면 빨간 점이 없어요.',
		],
	},
});

export const MeetupTab = meta.story({
	name: '모임 탭',
	parameters: {
		nextjs: { navigation: { pathname: '/coffee-chat', query: { tab: 'meetup' } } },
		caseConditions: [
			'모임 탭을 골랐다가 다른 화면에 다녀오면 모임 탭으로 돌아와요.',
			'모임 기획이 확정될 때까지 준비 중 안내를 보여줘요.',
		],
	},
});

Default.test(
	'모임 탭을 누르면 같은 화면에서 모임 탭으로 바뀌어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const coffeeChatTab = canvas.getByRole('tab', { name: '커피챗' });
		const meetupTab = canvas.getByRole('tab', { name: '모임' });

		await expect(coffeeChatTab).toHaveAttribute('aria-selected', 'true');
		await userEvent.click(meetupTab);
		await expect(meetupTab).toHaveAttribute('aria-selected', 'true');
		await expect(canvas.getByRole('tabpanel', { name: '모임' })).toHaveTextContent(
			'모임은 준비 중이에요',
		);
	},
);

Default.test('안 읽은 알림이 있으면 알림 아이콘이 알려줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: '알림, 안 읽은 알림 있음' })).toBeVisible();
	await expect(canvas.getByRole('link', { name: '내 커피챗' })).toBeVisible();
});

MultipleBanners.test('배너는 최대 3개까지만 보여요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const list = canvas.getByRole('list', { name: '이벤트' });
	await expect(within(list).getAllByRole('link')).toHaveLength(3);
	await expect(canvas.queryByText('네 번째 배너는 보이지 않아요')).not.toBeInTheDocument();
});

export const SummaryLoading = meta.story({
	name: '홈 요약 불러오는 중',
	args: { summary: undefined, banners: [] },
	parameters: {
		caseConditions: [
			'홈 요약을 불러오는 동안 상단 카드 자리에 같은 높이(170)의 회색 자리를 보여줘요.',
			'불러오지 못하면 상단 카드 영역을 숨기고, 디퍼 목록은 따로 불러와요.',
		],
	},
});

Default.test('내 커피챗과 알림은 각각의 화면으로 연결돼요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: '내 커피챗' })).toHaveAttribute(
		'href',
		'/coffee-chat/my',
	);
	await expect(canvas.getByRole('link', { name: /알림/ })).toHaveAttribute(
		'href',
		'/coffee-chat/notifications',
	);
});

export const ListOnly = meta.story({
	name: '배너와 상단 카드 없음',
	args: { banners: [], summary: { hasUnreadNotification: false, heroCard: { case: 'NONE' } } },
	parameters: { caseConditions: ['배너와 카드가 모두 없으면 첫 영역에 여백을 남기지 않아요.'] },
});

ListOnly.test('상단 영역이 비면 디퍼 목록부터 보여요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const panel = canvas.getByRole('tabpanel');
	const heading = canvas.getByRole('heading', { name: /커피챗을 열어둔 디퍼/ });
	await waitFor(() =>
		expect(heading.getBoundingClientRect().top - panel.getBoundingClientRect().top).toBeCloseTo(
			20,
			0,
		),
	);
});
