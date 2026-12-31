'use client';

import { useRef, useState } from 'react';
import { z } from 'zod';
import { type ImageResponse, image } from '@dpm-core/api';
import { toast } from '@dpm-core/shared';

export type ImageUploadItem = {
	id: string;
	fileName: string;
} & ({ status: 'uploaded'; imageId: number } | { status: 'uploading' | 'error'; file: File });

export function useImageUploads(initialImages: ImageResponse[] = []) {
	const [items, setItems] = useState<ImageUploadItem[]>(() =>
		initialImages.map(({ imageId, fileName }, index) => ({
			id: `image-${imageId}`,
			fileName: fileName?.trim() || `첨부 이미지 ${index + 1}`,
			imageId,
			status: 'uploaded',
		})),
	);
	const attachments = useRef(
		new Map<string, { digest?: string; imageId?: number }>(
			initialImages.map(({ imageId }) => [`image-${imageId}`, { imageId }]),
		),
	);
	const checks = useRef(Promise.resolve());

	function replaceItem(item: ImageUploadItem) {
		setItems((previousItems) =>
			previousItems.map((entry) => (entry.id === item.id ? item : entry)),
		);
	}

	async function start(item: ImageUploadItem) {
		if (item.status === 'uploaded') return;
		const { id, fileName, file } = item;
		const imageId = await uploadImage(file);
		const entry = attachments.current.get(id);
		if (!entry) return;
		if (imageId === null) {
			replaceItem({ id, fileName, file, status: 'error' });
			return;
		}
		const hasSameId = Array.from(attachments.current.values()).some(
			(other) => other.imageId === imageId,
		);
		if (hasSameId) {
			rejectDuplicate(id);
			return;
		}
		entry.imageId = imageId;
		replaceItem({ id, fileName, imageId, status: 'uploaded' });
	}

	function addFiles(files: File[]) {
		const added = files.map((file) => ({
			id: crypto.randomUUID(),
			fileName: file.name,
			file,
			status: 'uploading' as const,
		}));
		setItems((previousItems) => [...previousItems, ...added]);
		for (const item of added) {
			const { id, file } = item;
			attachments.current.set(id, {});
			// 선택 순서대로 중복만 확인하고 업로드는 병렬로 진행한다.
			checks.current = checks.current.then(async () => {
				const digest = await getDigest(file);
				const entry = attachments.current.get(id);
				if (!entry) return;
				const hasSameContent =
					digest &&
					Array.from(attachments.current.values()).some((other) => other.digest === digest);
				if (hasSameContent) {
					rejectDuplicate(id);
					return;
				}
				entry.digest = digest;
				start(item);
			});
		}
	}

	function rejectDuplicate(id: string) {
		remove(id);
		toast.error('같은 이미지는 한 번만 첨부할 수 있어요.');
	}

	function remove(id: string) {
		attachments.current.delete(id);
		setItems((previousItems) => previousItems.filter((item) => item.id !== id));
	}

	function retry(id: string) {
		const item = items.find((entry) => entry.id === id);
		if (item?.status !== 'error') return;
		replaceItem({ ...item, status: 'uploading' });
		start(item);
	}

	const uploaded = items.filter((item) => item.status === 'uploaded');

	return {
		items,
		addFiles,
		remove,
		retry,
		imageIds: uploaded.map((item) => item.imageId),
		isReady: uploaded.length === items.length,
	};
}

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const completedImageSchema = z.object({ data: z.object({ imageId: z.int().positive() }) });

async function getDigest(file: File) {
	if (!file.size || file.size > MAX_IMAGE_BYTES) return;
	try {
		const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
		return Array.from(new Uint8Array(hash)).join(',');
	} catch {
		// 파일 내용을 비교할 수 없는 환경에서는 제출 시 서버가 중복을 검사한다.
		return;
	}
}

async function uploadImage(file: File): Promise<number | null> {
	const contentType = file.type;
	if (contentType !== 'image/jpeg' && contentType !== 'image/png') return null;
	if (file.size === 0) return null;
	if (file.size > MAX_IMAGE_BYTES) return null;

	try {
		const { data } = await image.createUpload({ contentType, size: file.size });
		const expiresAt = Date.parse(data?.expiresAt);
		if (!Number.isFinite(expiresAt) || !data?.uploadUrl || !data.uploadId) return null;
		if (expiresAt <= Date.now()) return null;

		const uploaded = await fetch(data.uploadUrl, {
			method: 'PUT',
			body: file,
			headers: { 'Content-Type': contentType },
		});
		if (!uploaded.ok) return null;

		while (Date.now() < expiresAt) {
			const response = await image.completeUpload(data.uploadId);
			if (response.status === 200) {
				const result = completedImageSchema.safeParse(await response.json());
				if (!result.success) return null;
				return result.data.data.imageId;
			}
			if (![202, 429, 503].includes(response.status)) {
				return null;
			}

			const retryAfter = Number(response.headers.get('Retry-After'));
			const seconds =
				Number.isFinite(retryAfter) && retryAfter > 0
					? retryAfter
					: response.status === 202
						? 1
						: 3;
			const delay = seconds * 1000;
			if (Date.now() + delay >= expiresAt) return null;
			await new Promise((resolve) => setTimeout(resolve, delay));
		}
		return null;
	} catch {
		return null;
	}
}
