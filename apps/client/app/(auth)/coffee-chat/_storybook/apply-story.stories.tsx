import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ApplyFlowProvider } from '../_components/apply-flow-provider';
import { ApplyStoryScreen } from '../_components/apply-story-screen';
import { APPLY_STORY_MAX_LENGTH, type CoffeeChatApplyDraft } from '../_lib/apply';
import { MOCK_DIPPER_CARD } from '../_lib/mock-dipper-card';

const partner = {
	memberId: MOCK_DIPPER_CARD.memberId,
	name: MOCK_DIPPER_CARD.name,
	availableTimes: MOCK_DIPPER_CARD.availableTimes,
};

const meta = preview.meta({
	title: 'Cases/커피챗/신청 이야기 입력',
	component: ApplyStoryScreen,
	args: { initialDraft: { story: '' } as CoffeeChatApplyDraft },
	parameters: {
		nextjs: { navigation: { pathname: `/coffee-chat/dippers/${partner.memberId}/apply` } },
	},
	render: ({ initialDraft }, { id }) => (
		<ApplyFlowProvider key={id} partner={partner} initialDraft={initialDraft}>
			<ApplyStoryScreen />
		</ApplyFlowProvider>
	),
});

export const Empty = meta.story({
	name: '처음',
	parameters: {
		caseConditions: [
			'처음에는 입력칸이 비어 있고 [다음]이 꺼져 있어요.',
			'한 글자 이상 쓰면 [다음]이 켜지고, 공백만 있으면 꺼져 있어요.',
			'입력칸을 누르면 테두리가 진해지고, [다음]을 키보드 위에 꽉 찬 버튼으로 붙여요.',
		],
	},
});

export const Filled = meta.story({
	name: '입력 후',
	args: { initialDraft: { story: '포트폴리오에서 프로세스를 어떻게 보여주는지 궁금해요.' } },
	parameters: {
		caseConditions: ['2/2에서 뒤로 와도 적은 이야기가 남아 있어요.'],
	},
});

Empty.test('한 글자 이상 쓰면 다음으로 갈 수 있어요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const field = canvas.getByLabelText('나누고 싶은 이야기');
	const nextButton = canvas.getByRole('button', { name: '다음' });
	await expect(nextButton).toBeDisabled();

	await userEvent.type(field, '   ');
	await expect(nextButton).toBeDisabled();

	await userEvent.type(field, '포트폴리오 이야기');
	await expect(canvas.getByText(`12/${APPLY_STORY_MAX_LENGTH}`)).toBeVisible();
	await userEvent.click(nextButton);
	await expect(getRouter().push).toHaveBeenCalledWith(
		`/coffee-chat/dippers/${partner.memberId}/apply/schedule`,
	);
});

Empty.test('300자를 넘으면 더 입력되지 않아요', async ({ canvasElement, userEvent }) => {
	const canvas = within(canvasElement);
	const field = canvas.getByLabelText('나누고 싶은 이야기');
	await userEvent.click(field);
	await userEvent.paste('가'.repeat(APPLY_STORY_MAX_LENGTH + 20));
	await expect(field).toHaveValue('가'.repeat(APPLY_STORY_MAX_LENGTH));
	await expect(
		canvas.getByText(`${APPLY_STORY_MAX_LENGTH}/${APPLY_STORY_MAX_LENGTH}`),
	).toBeVisible();
});
