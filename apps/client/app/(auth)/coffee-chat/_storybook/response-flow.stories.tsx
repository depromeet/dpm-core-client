import { useEffect, useState } from 'react';
import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatHome } from '../_components/coffee-chat-home';
import { CounterProposalPageContent } from '../_components/counter-proposal-screen';
import { MyCoffeeChatPageContent } from '../_components/my-coffee-chat-screen';
import { ReceivedRequestPageContent } from '../_components/received-request-screen';
import { MOCK_SLOT_CALENDAR } from '../_lib/mock-apply-schedule';
import { getMockReceivedRequest } from '../_lib/mock-received-request';
import { QueryClientCase } from './with-query-client';

/** 받은 신청 두 건 · 최웹(31)과 정아이(32) */
const FLOW_VIEWS = {
	home: '커피챗 홈',
	my: '내 커피챗',
	request31: '최웹 신청',
	request32: '정아이 신청',
	counter31: '최웹 제안',
} as const;
type FlowView = keyof typeof FLOW_VIEWS;

/**
 * Storybook에서는 페이지 이동이 일어나지 않아서, 아래 버튼으로 같은 캐시를 쓰는 세 화면을 오가요.
 * 응답 뒤 홈으로 보내는 이동만 흉내 내고, 한 화면에서 응답한 결과가 다른 화면에 그대로 보이는지 확인해요.
 */
const ResponseFlowCase = () => {
	const [view, setView] = useState<FlowView>('home');

	useEffect(() => {
		getRouter().replace.mockImplementation((href: string) => {
			if (href.startsWith('/coffee-chat?toast=')) setView('home');
		});
	}, []);

	return (
		<QueryClientCase>
			{view === 'home' ? <CoffeeChatHome /> : null}
			{view === 'my' ? <MyCoffeeChatPageContent /> : null}
			{view === 'request31' ? (
				<ReceivedRequestPageContent request={getMockReceivedRequest(31)} />
			) : null}
			{view === 'request32' ? (
				<ReceivedRequestPageContent request={getMockReceivedRequest(32)} />
			) : null}
			{view === 'counter31' ? (
				<CounterProposalPageContent
					request={getMockReceivedRequest(31)}
					calendar={MOCK_SLOT_CALENDAR}
				/>
			) : null}
			<nav
				aria-label="확인할 화면"
				className="fixed inset-x-0 bottom-0 z-50 flex gap-1 bg-gray-900/90 p-2"
			>
				{(Object.keys(FLOW_VIEWS) as FlowView[]).map((item) => (
					<button
						key={item}
						type="button"
						aria-pressed={item === view}
						onClick={() => setView(item)}
						className="flex-1 rounded-md py-2 text-caption1 font-semibold text-white aria-pressed:bg-white aria-pressed:text-gray-900"
					>
						{FLOW_VIEWS[item]}
					</button>
				))}
			</nav>
		</QueryClientCase>
	);
};

const meta = preview.meta({
	title: 'Cases/커피챗/받은 신청 응답 흐름',
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat' } } },
	render: (_, { id }) => <ResponseFlowCase key={id} />,
});

export const ResponseFlow = meta.story({
	name: '받은 신청 두 건',
	parameters: {
		caseConditions: [
			'홈 상단 카드의 [신청 보기]는 받은 신청이 2건 이상이면 내 커피챗 받음 목록으로, 1건이면 그 신청으로 가요.',
			'내 커피챗 목록의 [응답하기]를 누르면 받은 신청으로 가요.',
			'수락하면 고른 일정이 홈의 다가오는 커피챗과 내 커피챗의 예정된 커피챗에 보여요.',
			'거절하면 받은 신청 건수가 줄고, 그 신청은 지난 커피챗의 성사되지 않은 커피챗에 보여요.',
			'이미 응답한 신청을 다시 열면 결과만 보여주고 버튼을 꺼요.',
			'다른 시간을 제안하면 그 신청은 신청 탭에서 ‘응답 대기’로 바뀌고, 홈의 받은 신청 건수가 줄어요.',
		],
	},
});

const openView = async (
	canvasElement: HTMLElement,
	userEvent: { click: (element: Element) => Promise<void> },
	view: FlowView,
) => {
	const nav = within(within(canvasElement).getByRole('navigation', { name: '확인할 화면' }));
	await userEvent.click(nav.getByRole('button', { name: FLOW_VIEWS[view] }));
};

ResponseFlow.test(
	'홈과 내 커피챗에서 받은 신청으로 갈 수 있어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await expect(await canvas.findByText('2개가 기다리고 있어요')).toBeVisible();
		await expect(canvas.getByRole('link', { name: '신청 보기' })).toHaveAttribute(
			'href',
			'/coffee-chat/my?tab=requests&direction=received',
		);

		await openView(canvasElement, userEvent, 'my');
		await expect(canvas.getByRole('link', { name: '최웹 커피챗 응답하기' })).toHaveAttribute(
			'href',
			'/coffee-chat/requests/31',
		);
		await expect(canvas.getByRole('link', { name: '정아이 커피챗 응답하기' })).toHaveAttribute(
			'href',
			'/coffee-chat/requests/32',
		);
	},
);

ResponseFlow.test(
	'수락하면 고른 일정이 홈과 내 커피챗에 보이고 다시 응답할 수 없어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await openView(canvasElement, userEvent, 'request31');
		await userEvent.click(await canvas.findByRole('radio', { name: '11월 29일 (일) 18:30' }));
		await userEvent.dblClick(canvas.getByRole('button', { name: '수락하기' }));
		await waitFor(() =>
			expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat?toast=accepted'),
		);

		// 수락하면 홈으로 돌아와요.
		await expect(await canvas.findByRole('link', { name: /^최웹님과의 커피챗/ })).toBeVisible();

		await openView(canvasElement, userEvent, 'my');
		await expect(canvas.getByRole('heading', { name: '예정된 커피챗 1' })).toBeVisible();
		await expect(canvas.queryByRole('link', { name: '최웹 커피챗 응답하기' })).toBeNull();

		await openView(canvasElement, userEvent, 'request31');
		await expect(await canvas.findByText('이미 수락한 신청이에요')).toBeVisible();
		await expect(canvas.getByRole('button', { name: '수락하기' })).toBeDisabled();
		await expect(canvas.getByRole('button', { name: '거절하기' })).toBeDisabled();
	},
);

ResponseFlow.test(
	'거절하면 받은 신청 건수가 줄고 지난 커피챗에 보여요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const screen = within(canvasElement.ownerDocument.body);
		await openView(canvasElement, userEvent, 'request32');
		await userEvent.click(await canvas.findByRole('button', { name: '거절하기' }));
		const dialog = within(await screen.findByRole('dialog'));
		await userEvent.click(dialog.getByRole('button', { name: '거절하기' }));
		await waitFor(() =>
			expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat?toast=rejected'),
		);

		// 거절하면 홈으로 돌아와요.
		await expect(await canvas.findByText('1개가 기다리고 있어요')).toBeVisible();
		await expect(canvas.getByRole('link', { name: '신청 보기' })).toHaveAttribute(
			'href',
			'/coffee-chat/requests/31',
		);

		await openView(canvasElement, userEvent, 'my');
		await expect(canvas.queryByRole('link', { name: '정아이 커피챗 응답하기' })).toBeNull();
		await userEvent.click(canvas.getByRole('tab', { name: /커피챗 히스토리/ }));
		await userEvent.click(canvas.getByRole('button', { name: /성사되지 않은 커피챗/ }));
		const failed = canvasElement.querySelector<HTMLElement>('#my-coffee-chat-failed');
		await expect(failed).not.toBeNull();
		// 방금 거절한 신청이 맨 위에 와요.
		const [latest] = within(failed as HTMLElement).getAllByRole('listitem');
		await expect(latest).toHaveTextContent(/정아이.*거절/);

		await openView(canvasElement, userEvent, 'request32');
		await expect(await canvas.findByText('이미 거절한 신청이에요')).toBeVisible();
	},
);

ResponseFlow.test(
	'다른 시간을 제안하면 응답 대기로 바뀌고 받은 신청 건수가 줄어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const screen = within(canvasElement.ownerDocument.body);
		await openView(canvasElement, userEvent, 'counter31');

		await userEvent.click(await canvas.findByRole('button', { name: /제안 1 날짜/ }));
		await userEvent.click(await screen.findByRole('button', { name: '11월 28일 (토)' }));
		await userEvent.click(screen.getByRole('button', { name: '20:00' }));
		await userEvent.click(screen.getByRole('button', { name: '선택 완료' }));
		await waitFor(() =>
			expect(canvasElement.ownerDocument.body.style.pointerEvents).not.toBe('none'),
		);
		await userEvent.click(canvas.getByRole('button', { name: /제안 2 날짜/ }));
		await userEvent.click(await screen.findByRole('button', { name: '11월 27일 (금)' }));
		await userEvent.click(screen.getByRole('button', { name: '19:00' }));
		await userEvent.click(screen.getByRole('button', { name: '선택 완료' }));
		await waitFor(() =>
			expect(canvasElement.ownerDocument.body.style.pointerEvents).not.toBe('none'),
		);
		await userEvent.click(canvas.getByRole('button', { name: '완료' }));
		await waitFor(() =>
			expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat?toast=countered'),
		);

		// 제안하면 홈으로 돌아와요.
		await expect(await canvas.findByText('1개가 기다리고 있어요')).toBeVisible();

		await openView(canvasElement, userEvent, 'my');
		await expect(canvas.queryByRole('link', { name: '최웹 커피챗 응답하기' })).toBeNull();
		const row = canvas.getByText('최웹').closest('li');
		await expect(row).toHaveTextContent('응답 대기');
	},
);
