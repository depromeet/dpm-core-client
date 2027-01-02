import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ReviewScreen } from '../_components/review-screen';
import { createMockReviewTarget } from '../_lib/mock-review';

const meta = preview.meta({
	title: 'Cases/커피챗/후기 작성',
	component: ReviewScreen,
	args: {
		target: createMockReviewTarget(41),
		onSubmit: fn(async () => {}),
		onSubmitted: fn(),
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/41/review' } } },
	render: (args, { id }) => <ReviewScreen key={id} {...args} />,
});

export const Writable = meta.story({
	name: '진행 여부 선택',
	parameters: {
		caseConditions: [
			'한 화면에서 진행 여부를 묻고, ‘네, 했어요’를 고르면 키워드와 한 줄 후기가 아래에서 올라와요. 다른 쪽을 고르면 다시 접혀요.',
			'‘상대가 오지 않았어요’를 고르면 [작성 완료]가 바로 켜지고, 노쇼로 저장해요.',
			'키워드를 하나 이상 골라야 [작성 완료]가 켜지고, 한 줄 후기는 선택이에요(0/300).',
			'완료 화면에서 뒤로 가면 작성 화면이 아니라 커피챗 홈으로 가요.',
			'X를 누르면 확인 없이 닫아요.',
		],
	},
});

Writable.test(
	'만났다고 하고 키워드를 고르면 후기를 남겨요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const doneButton = canvas.getByRole('button', { name: '작성 완료' });
		await expect(doneButton).toBeDisabled();
		await expect(canvas.queryByText('어떤 점이 좋았나요?')).toBeNull();
		await userEvent.click(canvas.getByRole('button', { name: '네, 했어요' }));
		// 같은 화면에 질문과 키워드가 함께 보여요.
		await expect(canvas.getByText('커피챗을 진행했나요?', { exact: false })).toBeVisible();
		await expect(canvas.getByText('어떤 점이 좋았나요?')).toBeInTheDocument();
		await expect(doneButton).toBeDisabled();
		await userEvent.click(canvas.getByRole('button', { name: '설명을 잘해줘요' }));
		await userEvent.type(canvas.getByRole('textbox'), '  고마웠어요  ');
		await userEvent.click(canvas.getByRole('button', { name: '작성 완료' }));
		await waitFor(() =>
			expect(args.onSubmit).toHaveBeenCalledWith({
				coffeeChatId: 41,
				attended: true,
				keywords: ['EXPLAINS_WELL'],
				comment: '고마웠어요',
			}),
		);
		await expect(args.onSubmitted).toHaveBeenCalledTimes(1);
		await expect(await canvas.findByText('후기를 남겼어요')).toBeInTheDocument();
		await expect(canvas.getByText('이서버님에게 키워드와 한 줄 후기를 남겼어요.')).toBeVisible();
	},
);

Writable.test(
	'진행 여부를 바꾸면 키워드 영역이 접히고 바로 완료할 수 있어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '네, 했어요' }));
		await expect(canvas.getByText('어떤 점이 좋았나요?')).toBeInTheDocument();
		await userEvent.click(canvas.getByRole('button', { name: '상대가 오지 않았어요' }));
		await expect(canvas.queryByText('어떤 점이 좋았나요?')).toBeNull();
		await expect(canvas.getByRole('button', { name: '작성 완료' })).toBeEnabled();
	},
);

Writable.test(
	'상대가 오지 않았으면 노쇼로 저장해요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole('button', { name: '상대가 오지 않았어요' }));
		await userEvent.click(canvas.getByRole('button', { name: '작성 완료' }));
		await waitFor(() =>
			expect(args.onSubmit).toHaveBeenCalledWith({ coffeeChatId: 41, attended: false }),
		);
		await expect(await canvas.findByText('후기를 남겼어요')).toBeInTheDocument();
		await expect(canvas.getByText('운영진이 확인할게요.')).toBeVisible();
	},
);

export const Written = meta.story({
	name: '이미 씀',
	args: { target: createMockReviewTarget(41, { status: 'WRITTEN' }) },
	parameters: { caseConditions: ['이미 후기를 썼으면 후기 완료 화면을 보여줘요.'] },
});

Written.test('다시 열면 남긴 내용을 단정하지 않는 문구를 보여줘요', async ({ canvasElement }) => {
	await expect(
		within(canvasElement).getByText('이서버님과의 커피챗 후기를 남겼어요.'),
	).toBeVisible();
});

Written.test('완료 화면에서 뒤로 가면 커피챗 홈으로 가요', async () => {
	window.dispatchEvent(new PopStateEvent('popstate'));
	await waitFor(() => expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat'));
});

export const Expired = meta.story({
	name: '기한 지남',
	args: { target: createMockReviewTarget(41, { status: 'EXPIRED' }) },
	parameters: { caseConditions: ['작성 기한(만남 다음 날부터 2일)이 지나면 안내만 보여줘요.'] },
});
