import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ky from 'ky';
import { expect, fireEvent, mocked, spyOn, waitFor } from 'storybook/test';
import { attendance, image } from '@dpm-core/api';
import { Toaster } from '@dpm-core/shared';

import preview from '@/.storybook/preview';

import { AbsenceSubmitForm } from '../_components/absence-reason-submit';

const response = <T,>(data: T) => ({ status: 'OK', code: 'SUCCESS', message: '', data });
const evidence = { imageId: 1, fileName: '증빙.png' };

function completeUploadResponse(imageId: number) {
	return ky.post('https://mock.invalid/complete', {
		hooks: { beforeRequest: [() => Response.json(response({ imageId }))] },
	});
}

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
					<Toaster position="top-center" visibleToasts={1} />
				</QueryClientProvider>
			);
		},
	],
	beforeEach() {
		const submit = spyOn(attendance, 'submitAbsenceReason').mockResolvedValue(response(null));
		const previewImage = spyOn(image, 'getImageUrl').mockResolvedValue(
			response({ url: '/empty.svg' }),
		);
		let nextId = 2;
		const create = spyOn(image, 'createUpload').mockImplementation(async () =>
			response({
				uploadId: String(nextId++),
				uploadUrl: 'data:,ok',
				expiresAt: new Date(Date.now() + 60000).toISOString(),
			}),
		);
		const complete = spyOn(image, 'completeUpload').mockImplementation((uploadId) =>
			completeUploadResponse(Number(uploadId)),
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
		await waitFor(() => expect(image.createUpload).toHaveBeenCalled());
		upload.reject(new Error('업로드 실패'));
		const retry = await canvas.findByRole('button', { name: /다시 업로드/ });
		await expect(save).toBeDisabled();
		await userEvent.click(retry);
		await waitFor(() => expect(save).toBeEnabled());
	},
);

const png = (name: string, contents: string) => new File([contents], name, { type: 'image/png' });

NewReport.test('이름이 달라도 같은 내용은 한 번만 업로드해요', async ({ canvas, userEvent }) => {
	const input = canvas.getByLabelText(/증빙 자료/);
	await userEvent.upload(input, [
		png('원본.png', 'a'),
		png('복사본.png', 'a'),
		png('원본.png', 'b'),
	]);
	const submit = canvas.getByRole('button', { name: '제출하기' });
	await waitFor(() => expect(submit).toBeEnabled());
	await expect(image.createUpload).toHaveBeenCalledTimes(2);
	await expect(canvas.queryByText('복사본.png')).not.toBeInTheDocument();
	await userEvent.click(submit);
	await waitFor(() =>
		expect(attendance.submitAbsenceReason).toHaveBeenCalledWith(
			{ sessionId: 1, contents: '가족 결혼', imageIds: [2, 3] },
			expect.anything(),
		),
	);
});

NewReport.test(
	'같은 파일을 다시 선택하면 건너뛰고 삭제 후에는 다시 첨부해요',
	async ({ canvas, userEvent }) => {
		const input = canvas.getByLabelText(/증빙 자료/);
		const submit = canvas.getByRole('button', { name: '제출하기' });
		const file = png('증빙.png', 'a');
		await userEvent.upload(input, file);
		await waitFor(() => expect(submit).toBeEnabled());
		await userEvent.upload(input, file);
		await waitFor(() => expect(submit).toBeEnabled());
		await expect(image.createUpload).toHaveBeenCalledTimes(1);
		await userEvent.click(canvas.getByRole('button', { name: '첨부 이미지 1 삭제' }));
		await expect(submit).toBeDisabled();
		await userEvent.upload(input, file);
		await waitFor(() => expect(submit).toBeEnabled());
		await expect(image.createUpload).toHaveBeenCalledTimes(2);
	},
);

EditReport.test(
	'서버에서 기존 증빙과 중복으로 판정하면 첨부를 수정할 수 있어요',
	async ({ canvas, userEvent }) => {
		const message = '같은 내용의 이미지를 중복해서 첨부할 수 없습니다';
		const duplicateError = Response.json({ code: 'ATTENDANCE-400-08', message }, { status: 400 });
		mocked(attendance.submitAbsenceReason).mockImplementationOnce(() =>
			ky.post('https://mock.invalid', { hooks: { beforeRequest: [() => duplicateError] } }).json(),
		);
		await userEvent.upload(canvas.getByLabelText(/증빙 자료/), png('사본.png', 'a'));
		const save = canvas.getByRole('button', { name: '수정 완료' });
		await waitFor(() => expect(save).toBeEnabled());
		await userEvent.click(save);
		await canvas.findByText(message);
		await userEvent.click(canvas.getByRole('button', { name: '첨부 이미지 2 삭제' }));
		await userEvent.click(save);
		await waitFor(() =>
			expect(attendance.submitAbsenceReason).toHaveBeenLastCalledWith(
				{ sessionId: 1, contents: '가족 결혼', imageIds: [1] },
				expect.anything(),
			),
		);
	},
);

EditReport.test(
	'업로드 결과가 기존 이미지와 같은 ID면 기존 증빙만 유지해요',
	async ({ canvas, userEvent }) => {
		mocked(image.completeUpload).mockImplementationOnce(() =>
			completeUploadResponse(evidence.imageId),
		);
		await userEvent.upload(canvas.getByLabelText(/증빙 자료/), png('중복.png', 'a'));
		await canvas.findByText('같은 이미지는 한 번만 첨부할 수 있어요.');
		await userEvent.click(canvas.getByRole('button', { name: '수정 완료' }));
		await waitFor(() =>
			expect(attendance.submitAbsenceReason).toHaveBeenCalledWith(
				{ sessionId: 1, contents: '가족 결혼', imageIds: [1] },
				expect.anything(),
			),
		);
	},
);

NewReport.test(
	'지원하지 않는 파일이 같은 내용의 정상 이미지 첨부를 막지 않아요',
	async ({ canvas, userEvent }) => {
		const invalid = new File(['a'], '잘못된 형식.gif', { type: 'image/gif' });
		const input = canvas.getByLabelText(/증빙 자료/);
		await fireEvent.change(input, { target: { files: [invalid, png('증빙.png', 'a')] } });

		const retry = await canvas.findByRole('button', { name: '첨부 이미지 1 다시 업로드' });
		await userEvent.click(retry);
		await waitFor(() => expect(image.completeUpload).toHaveBeenCalledTimes(1));
		await expect(image.createUpload).toHaveBeenCalledTimes(1);
		await expect(canvas.getByRole('button', { name: '제출하기' })).toBeDisabled();
		await userEvent.click(canvas.getByRole('button', { name: '첨부 이미지 1 삭제' }));
		await waitFor(() => expect(canvas.getByRole('button', { name: '제출하기' })).toBeEnabled());
	},
);
