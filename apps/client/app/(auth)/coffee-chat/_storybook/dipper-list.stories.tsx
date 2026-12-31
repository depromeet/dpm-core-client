import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatScreen } from '../_components/coffee-chat-screen';
import type { CoffeeChatHomeSummary, FetchOpenDippers } from '../_lib/coffee-chat-home';
import {
	createMockFetchOpenDippers,
	createMockOpenDippers,
	MOCK_COFFEE_CHAT_EVENT_BANNERS,
	MOCK_COFFEE_CHAT_HOME_SUMMARY,
	MOCK_OPEN_DIPPERS,
	mockFetchOpenDippers,
} from '../_lib/mock-coffee-chat-home';
import { QueryClientCase } from './with-query-client';

const closedSummary: CoffeeChatHomeSummary = {
	...MOCK_COFFEE_CHAT_HOME_SUMMARY,
	heroCard: { case: 'CLOSED' },
};
const pending: FetchOpenDippers = () => new Promise(() => undefined);
const failed: FetchOpenDippers = () => Promise.reject(new Error('디퍼 목록 조회 실패'));

const meta = preview.meta({
	title: 'Cases/커피챗/열어둔 디퍼 목록',
	component: CoffeeChatScreen,
	args: {
		summary: closedSummary,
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
	name: '열어둔 디퍼',
	parameters: {
		caseConditions: [
			'같은 기수에서 커피챗을 열어둔 디퍼만 보여주고, 나는 빼요.',
			'파트 칩은 하나만 고를 수 있고, 고르면 같은 화면에서 목록만 다시 불러와요.',
			'회사 인증을 하지 않은 디퍼는 회사 줄 없이 이름과 팀만 보여줘요.',
		],
	},
});

export const Empty = meta.story({
	name: '열어둔 디퍼 없음',
	args: { fetchOpenDippers: createMockFetchOpenDippers([]) },
	parameters: {
		caseConditions: ['열어둔 디퍼가 한 명도 없으면 인원 수 대신 빈 상태를 보여줘요.'],
	},
});

export const EmptyPart = meta.story({
	name: '파트 결과 없음',
	tags: ['!dev'],
	args: {
		fetchOpenDippers: createMockFetchOpenDippers(
			MOCK_OPEN_DIPPERS.filter((dipper) => dipper.part !== 'IOS'),
		),
	},
});

export const LongList = meta.story({
	name: '긴 목록 · 이어 불러오기',
	args: { fetchOpenDippers: createMockFetchOpenDippers(createMockOpenDippers(45)) },
	parameters: {
		caseConditions: ['한 번에 20명씩 불러오고, 목록 끝에 닿으면 다음 20명을 이어 불러와요.'],
	},
});

export const Loading = meta.story({
	name: '불러오는 중',
	args: { fetchOpenDippers: pending },
});

export const Failed = meta.story({
	name: '불러오기 실패',
	args: { fetchOpenDippers: failed },
});

Default.test('파트 칩을 고르면 그 파트 디퍼만 보여요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const list = await canvas.findByRole('list', { name: '열어둔 디퍼' });
	await expect(within(list).getAllByRole('listitem')).toHaveLength(MOCK_OPEN_DIPPERS.length);

	await userEvent.click(canvas.getByRole('button', { name: '디자인' }));
	await waitFor(() =>
		expect(within(list).getAllByRole('listitem')).toHaveLength(
			MOCK_OPEN_DIPPERS.filter((dipper) => dipper.part === 'DESIGN').length,
		),
	);
	await expect(canvas.getByRole('heading', { name: /커피챗을 열어둔 디퍼/ })).toHaveTextContent(
		'3',
	);
});

Default.test('디퍼를 누르면 그 디퍼의 명함으로 가요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const [first] = MOCK_OPEN_DIPPERS;
	await expect(await canvas.findByRole('link', { name: new RegExp(first.name) })).toHaveAttribute(
		'href',
		`/coffee-chat/dippers/${first.memberId}?source=coffee-chat`,
	);
});

EmptyPart.test(
	'고른 파트에 디퍼가 없으면 빈 상태를 보여줘요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await canvas.findByRole('list', { name: '열어둔 디퍼' });
		await userEvent.click(canvas.getByRole('button', { name: 'iOS' }));
		await expect(await canvas.findByText('아직 커피챗을 열어둔 디퍼가 없어요')).toBeVisible();
	},
);

LongList.test('목록 끝까지 내리면 다음 디퍼를 이어 불러와요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	const list = await canvas.findByRole('list', { name: '열어둔 디퍼' });
	await expect(within(list).getAllByRole('listitem')).toHaveLength(20);

	within(list).getAllByRole('listitem').at(-1)?.scrollIntoView();
	await waitFor(() => expect(within(list).getAllByRole('listitem')).toHaveLength(40));
});

Failed.test('조회에 실패하면 인원 수 대신 다시 시도 버튼을 보여줘요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(await canvas.findByRole('button', { name: '다시 시도' })).toBeEnabled();
	await expect(canvas.getByRole('heading', { name: /커피챗을 열어둔 디퍼/ })).not.toHaveTextContent(
		'0',
	);
});

export const NextPageFailed = meta.story({
	name: '다음 페이지 불러오기 실패',
	parameters: { caseConditions: ['두 번째 페이지를 처음 불러올 때만 실패해요.'] },
	render: function RetryPage(args) {
		const [fetchPage] = useState<FetchOpenDippers>(() => {
			const fetchList = createMockFetchOpenDippers(createMockOpenDippers(25));
			let failOnce = true;
			return (params: Parameters<FetchOpenDippers>[0]) => {
				if (params.page === 1 && failOnce) {
					failOnce = false;
					return failed(params);
				}
				return fetchList(params);
			};
		});
		return (
			<QueryClientCase>
				<CoffeeChatScreen {...args} fetchOpenDippers={fetchPage} />
			</QueryClientCase>
		);
	},
});

NextPageFailed.test(
	'다음 페이지 실패 후 기존 목록을 유지하고 다시 시도해요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const list = within(await canvas.findByRole('list', { name: '열어둔 디퍼' }));
		list.getAllByRole('listitem').at(-1)?.scrollIntoView();
		const retry = await canvas.findByRole('button', { name: '다시 시도' });
		await expect(list.getAllByRole('listitem')).toHaveLength(20);
		await userEvent.click(retry);
		await waitFor(() => expect(list.getAllByRole('listitem')).toHaveLength(25));
		await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
	},
);
