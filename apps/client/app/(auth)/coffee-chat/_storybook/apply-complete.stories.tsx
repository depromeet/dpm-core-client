import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ApplyCompleteScreen } from '../_components/apply-complete-screen';
import { ApplyFlowProvider } from '../_components/apply-flow-provider';
import { MOCK_APPLY_DRAFT, MOCK_APPLY_PARTNER, MOCK_APPLY_SUBMISSION } from '../_lib/mock-apply';

const partner = MOCK_APPLY_PARTNER;

const meta = preview.meta({
	title: 'Cases/커피챗/신청 완료',
	component: ApplyCompleteScreen,
	parameters: {
		nextjs: {
			navigation: { pathname: `/coffee-chat/dippers/${partner.memberId}/apply/complete` },
		},
	},
	render: (_, { id }) => (
		<ApplyFlowProvider
			key={id}
			partner={partner}
			initialDraft={MOCK_APPLY_DRAFT}
			initialSubmission={MOCK_APPLY_SUBMISSION}
		>
			<ApplyCompleteScreen />
		</ApplyFlowProvider>
	),
});

export const Default = meta.story({
	name: '신청 완료',
	parameters: {
		caseConditions: [
			'보낸 신청을 영수증으로 보여줘요. 신청 일시 · 상대 · 파트 · 제안 1 · 2 · 장소 · 이야기가 들어가요.',
			'영수증이 나오는 모션과 배경은 디자이너 작업으로 바꿀 예정이에요.',
			'신청을 보내지 않고 바로 열면 커피챗 홈으로 보내요.',
		],
	},
});

Default.test(
	'보낸 신청을 영수증으로 보여주고 홈으로 갈 수 있어요',
	async ({ canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const receipt = within(canvas.getByRole('article', { name: '신청 영수증' }));
		await expect(receipt.getByText('2026.11.25 14:32')).toBeVisible();
		await expect(receipt.getByText('11월 28일 (토) 18:30')).toBeVisible();
		await expect(receipt.getByText('12월 1일 (화) 19:30')).toBeVisible();
		await expect(receipt.getByText('강남역 2번 출구 근처 카페')).toBeVisible();
		await expect(receipt.getByText('포트폴리오 프로세스가 궁금해요')).toBeVisible();

		await userEvent.click(canvas.getByRole('button', { name: '홈으로' }));
		await expect(getRouter().replace).toHaveBeenCalledWith('/coffee-chat');
	},
);
