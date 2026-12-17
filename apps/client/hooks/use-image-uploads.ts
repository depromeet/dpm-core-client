'use client';

import { useState } from 'react';
import { z } from 'zod';
import { type ImageResponse, image } from '@dpm-core/api';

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
	function replaceItem(item: ImageUploadItem) {
		setItems((previousItems) =>
			previousItems.map((entry) => (entry.id === item.id ? item : entry)),
		);
	}

	async function start(item: ImageUploadItem) {
		if (item.status === 'uploaded') return;
		const { id, fileName, file } = item;
		replaceItem({ id, fileName, file, status: 'uploading' });
		const imageId = await uploadImage(file);
		replaceItem(
			imageId === null
				? { id, fileName, file, status: 'error' }
				: { id, fileName, imageId, status: 'uploaded' },
		);
	}

	function addFiles(files: File[]) {
		const added: ImageUploadItem[] = files.map((file) => ({
			id: crypto.randomUUID(),
			fileName: file.name,
			file,
			status: 'uploading',
		}));
		setItems((previousItems) => [...previousItems, ...added]);
		for (const item of added) start(item);
	}

	function remove(id: string) {
		setItems((previousItems) => previousItems.filter((item) => item.id !== id));
	}

	function retry(id: string) {
		const item = items.find((entry) => entry.id === id);
		if (item?.status === 'error') start(item);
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
