import { useState } from 'react';
import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { CoffeeChatHistoryDetailContainer } from '../_components/coffee-chat-history-detail-screen';
import { MyCoffeeChatPageContent } from '../_components/my-coffee-chat-screen';
import { ReviewPageContent } from '../_components/review-screen';
import { createMockReviewTarget } from '../_lib/mock-review';
import { QueryClientCase } from './with-query-client';

/** 최웹(41) · 만난 뒤 아직 후기를 쓰지 않은 커피챗 */
const FLOW_VIEWS = {
	review: '후기 작성',
	history: '지난 커피챗',
	detail: '커피챗 상세',
} as const;
type FlowView = keyof typeof FLOW_VIEWS;

/**
 * Storybook에서는 페이지 이동이 일어나지 않아서, 아래 버튼으로 같은 캐시를 쓰는 세 화면을 오가요.
 * 후기를 남긴 결과가 지난 커피챗과 커피챗 상세에 그대로 보이는지 확인해요.
 */
const ReviewFlowCase = () => {
	const [view, setView] = useState<FlowView>('review');

	return (
		<QueryClientCase>
			{view === 'review' ? (
				<ReviewPageContent
					target={createMockReviewTarget(41, {
						partner: { memberId: 1041, name: '최웹', part: 'WEB', teamNumber: 2 },
					})}
				/>
			) : null}
			{view === 'history' ? <MyCoffeeChatPageContent initialTab="history" /> : null}
			{view === 'detail' ? <CoffeeChatHistoryDetailContainer coffeeChatId={41} /> : null}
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
	title: 'Cases/커피챗/후기 작성 흐름',
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/41/review' } } },
	render: (_, { id }) => <ReviewFlowCase key={id} />,
});

export const ReviewFlow = meta.story({
	name: '후기 남기고 확인하기',
	parameters: {
		caseConditions: [
			'후기를 남기면 지난 커피챗의 [후기 작성]이 ‘완료’로 바뀌어요.',
			'커피챗 상세의 내 후기에 고른 키워드와 한 줄 후기가 보여요.',
			'후기를 남긴 커피챗의 후기 작성을 다시 열면 완료 화면을 보여줘요.',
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

ReviewFlow.test(
	'후기를 남기면 지난 커피챗과 커피챗 상세에 반영돼요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await openView(canvasElement, userEvent, 'history');
		await expect(canvas.getByRole('link', { name: '최웹 커피챗 후기 작성' })).toBeVisible();

		await openView(canvasElement, userEvent, 'review');
		await userEvent.click(canvas.getByRole('button', { name: '네, 했어요' }));
		await userEvent.click(canvas.getByRole('button', { name: '설명을 잘해줘요' }));
		await userEvent.type(canvas.getByRole('textbox'), '고마웠어요');
		await userEvent.click(canvas.getByRole('button', { name: '작성 완료' }));
		await expect(await canvas.findByText('후기를 남겼어요')).toBeInTheDocument();

		await openView(canvasElement, userEvent, 'history');
		await expect(canvas.queryByRole('link', { name: '최웹 커피챗 후기 작성' })).toBeNull();

		await openView(canvasElement, userEvent, 'detail');
		const mine = within(await canvas.findByRole('region', { name: '내가 남긴 후기' }));
		await expect(mine.getByText('설명을 잘해줘요')).toBeVisible();
		await expect(mine.getByText('고마웠어요')).toBeVisible();

		await openView(canvasElement, userEvent, 'review');
		await expect(await canvas.findByText('후기를 남겼어요')).toBeInTheDocument();
	},
);
