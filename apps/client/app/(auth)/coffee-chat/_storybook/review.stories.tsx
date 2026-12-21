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
	},
	parameters: { nextjs: { navigation: { pathname: '/coffee-chat/41/review' } } },
	render: (args, { id }) => <ReviewScreen key={id} {...args} />,
});

export const Writable = meta.story({
	name: '진행 여부 선택',
	parameters: {
		caseConditions: [
			'‘네, 했어요’를 고르면 키워드 · 한 줄 후기 화면으로 넘어가요.',
			'‘상대가 오지 않았어요’를 고르면 노쇼로 저장하고 완료 화면을 보여줘요.',
			'키워드를 하나 이상 골라야 [작성 완료]가 켜지고, 한 줄 후기는 선택이에요(0/300).',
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
		await userEvent.click(canvas.getByRole('button', { name: '네, 했어요' }));
		await userEvent.click(doneButton);
		await expect(canvas.getByText('어떤 점이 좋았나요?')).toBeInTheDocument();
		await expect(canvas.getByRole('button', { name: '작성 완료' })).toBeDisabled();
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
		await expect(await canvas.findByText('후기를 남겼어요')).toBeInTheDocument();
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
		await expect(await canvas.findByText('알려줘서 고마워요')).toBeInTheDocument();
	},
);

export const Written = meta.story({
	name: '이미 씀',
	args: { target: createMockReviewTarget(41, { status: 'WRITTEN' }) },
	parameters: { caseConditions: ['이미 후기를 썼으면 후기 완료 화면을 보여줘요.'] },
});

export const Expired = meta.story({
	name: '기한 지남',
	args: { target: createMockReviewTarget(41, { status: 'EXPIRED' }) },
	parameters: { caseConditions: ['작성 기한(만남 다음 날부터 2일)이 지나면 안내만 보여줘요.'] },
});
