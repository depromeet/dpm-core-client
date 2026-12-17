import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ky from 'ky';
import { expect, mocked, spyOn, waitFor } from 'storybook/test';
import { attendance, image } from '@dpm-core/api';

import preview from '@/.storybook/preview';

import { AbsenceSubmitForm } from '../_components/absence-reason-submit';

const response = <T,>(data: T) => ({ status: 'OK', code: 'SUCCESS', message: '', data });
const evidence = { imageId: 1, fileName: '증빙.png' };

const meta = preview.meta({
	title: 'Cases/출석/결석 사유서',
	component: AbsenceSubmitForm,
	args: {
		sessionId: 1,
		isApproved: false,
		isEditing: false,
		defaultContents: '가족 결혼',
		defaultImages: [],
	},
	decorators: [
		(Story) => {
			const [client] = useState(() => new QueryClient());
			return (
				<QueryClientProvider client={client}>
					<Story />
				</QueryClientProvider>
			);
		},
	],
	beforeEach() {
		const submit = spyOn(attendance, 'submitAbsenceReason').mockResolvedValue(response(null));
		const previewImage = spyOn(image, 'getImageUrl').mockResolvedValue(
			response({ url: '/empty.svg' }),
		);
		const create = spyOn(image, 'createUpload').mockImplementation(async () =>
			response({
				uploadId: 'test-upload',
				uploadUrl: 'data:,ok',
				expiresAt: new Date(Date.now() + 60000).toISOString(),
			}),
		);
		let nextId = 2;
		const complete = spyOn(image, 'completeUpload').mockImplementation(() =>
			ky.post('https://mock.invalid/complete', {
				hooks: { beforeRequest: [() => Response.json(response({ imageId: nextId++ }))] },
			}),
		);

		return () => {
			submit.mockRestore();
			previewImage.mockRestore();
			create.mockRestore();
			complete.mockRestore();
		};
	},
});

export const NewReport = meta.story({
	name: '신규 제출 · 사유만 선택',
	parameters: { caseConditions: ['사유를 선택해도 증빙 이미지가 없으면 제출할 수 없어요.'] },
});

NewReport.test('업로드를 마치면 증빙과 함께 제출할 수 있어요', async ({ canvas, userEvent }) => {
	const submit = canvas.getByRole('button', { name: '제출하기' });
	await expect(submit).toBeDisabled();
	await userEvent.upload(
		canvas.getByLabelText(/증빙 자료/),
		new File(['test'], evidence.fileName, { type: 'image/png' }),
	);
	await waitFor(() => expect(submit).toBeEnabled());
	await userEvent.click(submit);
	await waitFor(() =>
		expect(attendance.submitAbsenceReason).toHaveBeenCalledWith(
			{ sessionId: 1, contents: '가족 결혼', imageIds: [2] },
			expect.anything(),
		),
	);
});

export const EditReport = meta.story({
	name: '수정 · 기존 증빙 한 장',
	args: { isEditing: true, defaultImages: [evidence] },
});

EditReport.test('마지막 증빙을 삭제하면 수정할 수 없어요', async ({ canvas, userEvent }) => {
	const save = canvas.getByRole('button', { name: '수정 완료' });
	await expect(save).toBeEnabled();
	await userEvent.click(canvas.getByRole('button', { name: '첨부 이미지 1 삭제' }));
	await expect(save).toBeDisabled();
});

EditReport.test(
	'추가 업로드 중이거나 실패하면 기존 증빙이 있어도 수정할 수 없어요',
	async ({ canvas, userEvent }) => {
		const save = canvas.getByRole('button', { name: '수정 완료' });
		const upload = Promise.withResolvers<never>();
		mocked(image.createUpload).mockReturnValueOnce(upload.promise);
		await userEvent.upload(
			canvas.getByLabelText(/증빙 자료/),
			new File(['test'], '추가.png', { type: 'image/png' }),
		);
		await expect(save).toBeDisabled();
		upload.reject(new Error('업로드 실패'));
		const retry = await canvas.findByRole('button', { name: /다시 업로드/ });
		await expect(save).toBeDisabled();
		await userEvent.click(retry);
		await waitFor(() => expect(save).toBeEnabled());
	},
);
