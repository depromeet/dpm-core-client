import { getRouter } from '@storybook/nextjs-vite/navigation.mock';
import { expect, fn, waitFor, within } from 'storybook/test';

import preview from '../../../../.storybook/preview';
import { ApplyFlowProvider } from '../_components/apply-flow-provider';
import { ApplyOpenChatScreen } from '../_components/apply-open-chat-screen';
import { createMockSubmitApply, MOCK_APPLY_DRAFT, MOCK_APPLY_PARTNER } from '../_lib/mock-apply';

const partner = MOCK_APPLY_PARTNER;

const meta = preview.meta({
	title: 'Cases/커피챗/신청 3 오픈채팅',
	component: ApplyOpenChatScreen,
	args: {
		initialDraft: { ...MOCK_APPLY_DRAFT, openChatUrl: '' },
		submitApply: fn(createMockSubmitApply({ appliedAt: '2026-11-25T14:32:00+09:00' })),
	},
	parameters: {
		nextjs: {
			navigation: { pathname: `/coffee-chat/dippers/${partner.memberId}/apply/open-chat` },
		},
	},
	render: ({ initialDraft, submitApply }, { id }) => (
		<ApplyFlowProvider
			key={id}
			partner={partner}
			initialDraft={initialDraft}
			submitApply={submitApply}
		>
			<ApplyOpenChatScreen />
		</ApplyFlowProvider>
	),
});

export const Empty = meta.story({
	name: '처음',
	parameters: {
		caseConditions: [
			'open.kakao.com 링크를 넣어야 [완료]가 켜져요.',
			'[완료]를 누르면 신청을 보내고, 보내는 동안에는 버튼을 막아 두 번 보내지 않아요.',
			'신청이 끝나면 완료 화면으로 바꿔서 가요. 완료 화면에서 뒤로 가도 신청 화면으로 돌아오지 않아요.',
		],
	},
});

export const InvalidLink = meta.story({
	name: '오픈채팅 링크가 아님',
	args: { initialDraft: { ...MOCK_APPLY_DRAFT, openChatUrl: 'https://example.com/chat' } },
	parameters: {
		caseConditions: ['다른 주소를 넣으면 안내 문구를 빨갛게 보여주고 [완료]를 꺼둬요.'],
	},
});

Empty.test(
	'오픈채팅 링크를 넣고 완료하면 한 번만 보내요',
	async ({ args, canvasElement, userEvent }) => {
		const canvas = within(canvasElement);
		const submitButton = canvas.getByRole('button', { name: '완료' });
		await expect(submitButton).toBeDisabled();

		await userEvent.type(canvas.getByLabelText('오픈채팅 링크'), MOCK_APPLY_DRAFT.openChatUrl);
		await userEvent.dblClick(submitButton);
		await expect(canvas.getByRole('button', { name: '보내는 중' })).toBeDisabled();

		await waitFor(() =>
			expect(getRouter().replace).toHaveBeenCalledWith(
				`/coffee-chat/dippers/${partner.memberId}/apply/complete`,
			),
		);
		await expect(args.submitApply).toHaveBeenCalledTimes(1);
	},
);

InvalidLink.test('오픈채팅 링크가 아니면 완료할 수 없어요', async ({ canvasElement }) => {
	const canvas = within(canvasElement);
	await expect(canvas.getByLabelText('오픈채팅 링크')).toHaveAttribute('aria-invalid', 'true');
	await expect(canvas.getByRole('button', { name: '완료' })).toBeDisabled();
});

export const RetryAfterFailure = meta.story({
	name: '제출 실패 후 재시도',
	args: {
		initialDraft: MOCK_APPLY_DRAFT,
		submitApply: fn(createMockSubmitApply({ delay: 0 })),
	},
});

RetryAfterFailure.test(
	'제출에 실패해도 링크를 유지하고 다시 제출할 수 있어요',
	async ({ args, canvasElement, userEvent }) => {
		args.submitApply.mockRejectedValueOnce(new Error('신청 실패'));
		const canvas = within(canvasElement);
		const submitButton = canvas.getByRole('button', { name: '완료' });
		await userEvent.click(submitButton);
		await waitFor(() => expect(submitButton).toBeEnabled());
		await expect(args.submitApply).toHaveBeenCalledTimes(1);
		await expect(getRouter().replace).not.toHaveBeenCalled();
		await expect(canvas.getByLabelText('오픈채팅 링크')).toHaveValue(MOCK_APPLY_DRAFT.openChatUrl);
		await userEvent.click(submitButton);
		await waitFor(() =>
			expect(getRouter().replace).toHaveBeenCalledWith(
				`/coffee-chat/dippers/${partner.memberId}/apply/complete`,
			),
		);
		await expect(args.submitApply).toHaveBeenCalledTimes(2);
	},
);
