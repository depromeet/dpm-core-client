import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatScreen } from '../_components/coffee-chat-screen';
import type { CoffeeChatHeroCard } from '../_lib/coffee-chat-home';
import {
	MOCK_COFFEE_CHAT_EVENT_BANNERS,
	MOCK_COFFEE_CHAT_HOME_SUMMARY,
	mockFetchOpenDippers,
	MOCK_UPCOMING_COFFEE_CHATS,
} from '../_lib/mock-coffee-chat-home';
import { QueryClientCase } from './with-query-client';

const [nearestCoffeeChat] = MOCK_UPCOMING_COFFEE_CHATS;

const withHeroCard = (heroCard: CoffeeChatHeroCard) => ({
	summary: { ...MOCK_COFFEE_CHAT_HOME_SUMMARY, heroCard },
});

const meta = preview.meta({
	title: 'Cases/커피챗/상단 카드',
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

export const Upcoming = meta.story({
	name: '① 다가오는 커피챗',
	args: withHeroCard({ case: 'UPCOMING', coffeeChats: [nearestCoffeeChat] }),
	parameters: {
		caseConditions: [
			'확정된 커피챗이 있으면 다른 상태보다 먼저 보여줘요.',
			'카드를 누르면 내 커피챗 예정 카드로, 오픈채팅은 외부 링크로, 토크 메뉴는 오늘의 토크 메뉴로 가요.',
		],
	},
});

export const UpcomingMultiple = meta.story({
	name: '① 다가오는 커피챗 여러 개',
	args: withHeroCard({ case: 'UPCOMING', coffeeChats: MOCK_UPCOMING_COFFEE_CHATS }),
	parameters: {
		caseConditions: [
			'확정이 여러 개면 가장 가까운 커피챗부터 가로로 넘기고, 아래 점으로 위치를 보여줘요.',
		],
	},
});

export const UpcomingToday = meta.story({
	name: '① 오늘 만나는 커피챗 · 오픈채팅 없음',
	args: withHeroCard({
		case: 'UPCOMING',
		coffeeChats: [{ ...nearestCoffeeChat, dDay: 0, openChatUrl: null }],
	}),
	parameters: {
		caseConditions: [
			'당일이면 D-day 대신 ‘오늘’을 보여줘요.',
			'상대가 오픈채팅 링크를 등록하지 않았으면 오픈채팅 버튼을 숨겨요.',
		],
	},
});

export const Received = meta.story({
	name: '② 받은 신청',
	args: withHeroCard({ case: 'RECEIVED', pendingCount: 2, pendingCoffeeChatId: null }),
	parameters: {
		caseConditions: [
			'확정된 커피챗은 없고 응답할 받은 신청이 있을 때 보여줘요.',
			'신청이 여러 개면 신청 보기가 내 커피챗 신청 탭의 받음 칩으로 가요.',
		],
	},
});

export const ReceivedSingle = meta.story({
	name: '② 받은 신청 1개',
	tags: ['!dev'],
	args: withHeroCard({ case: 'RECEIVED', pendingCount: 1, pendingCoffeeChatId: 21 }),
});

export const Closed = meta.story({
	name: '③ 커피챗 열어두지 않음',
	args: withHeroCard({ case: 'CLOSED' }),
	parameters: {
		caseConditions: [
			'커피챗을 열어두지 않았으면 커피챗 설정으로 가는 커피챗 열기 버튼을 보여줘요.',
		],
	},
});

export const Open = meta.story({
	name: '④ 이미 열어둠 · 받은 신청 없음',
	args: withHeroCard({ case: 'OPEN', openDipperCount: 12 }),
	parameters: {
		caseConditions: [
			'받은 신청도 확정된 커피챗도 없고 이미 커피챗을 열어뒀으면, 열어둔 디퍼에게 먼저 신청해보라고 안내해요.',
		],
	},
});

export const None = meta.story({
	name: '카드 없음',
	args: withHeroCard({ case: 'NONE' }),
	parameters: {
		caseConditions: ['서버가 보여줄 카드가 없다고 내려주면 상단 카드 영역을 숨겨요.'],
	},
});

UpcomingMultiple.test('확정된 커피챗을 모두 가로로 넘겨볼 수 있어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const carousel = canvas.getByRole('list', { name: '다가오는 커피챗' });
	await expect(within(carousel).getAllByRole('listitem')).toHaveLength(
		MOCK_UPCOMING_COFFEE_CHATS.length,
	);
	await expect(canvas.getByText('D-1')).toBeVisible();
});

UpcomingToday.test('당일이면 오늘로 보이고 오픈채팅 버튼이 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByText('오늘')).toBeVisible();
	await expect(canvas.queryByRole('button', { name: '오픈채팅' })).not.toBeInTheDocument();
});

Received.test(
	'받은 신청이 여러 개면 받음 칩이 열린 신청 탭으로 가요',
	async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole('link', { name: '신청 보기' })).toHaveAttribute(
			'href',
			'/coffee-chat/my?tab=requests&direction=received',
		);
	},
);

ReceivedSingle.test('받은 신청이 하나면 그 신청으로 바로 가요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByRole('link', { name: '신청 보기' })).toHaveAttribute(
		'href',
		'/coffee-chat/requests/21',
	);
});

None.test('보여줄 카드가 없으면 상단 카드가 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.queryByRole('article')).not.toBeInTheDocument();
});

UpcomingMultiple.test(
	'다음 카드로 넘기면 위치 표시와 토크 메뉴 대상이 맞아요',
	async ({ canvasElement }) => {
		const carousel = within(canvasElement).getByRole('list', { name: '다가오는 커피챗' });
		const [first, second] = within(carousel).getAllByRole('listitem');
		await expect(first).toHaveAttribute('aria-current', 'true');
		carousel.scrollLeft = carousel.scrollWidth;
		await waitFor(() => expect(second).toHaveAttribute('aria-current', 'true'));
		await expect(within(second).getByRole('link', { name: '토크 메뉴' })).toHaveAttribute(
			'href',
			'/coffee-chat/12/talk-menu',
		);
	},
);

Closed.test('커피챗 열기를 누르면 설정 화면으로 가요', async ({ canvasElement }) => {
	await expect(within(canvasElement).getByRole('link', { name: '커피챗 열기' })).toHaveAttribute(
		'href',
		'/coffee-chat/settings',
	);
});
