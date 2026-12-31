'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { type ImageResponse, image } from '@dpm-core/api';
import { toast } from '@dpm-core/shared';

interface PendingUpload {
	id: string;
	fileName: string;
	file: File;
	controller: AbortController;
	status: 'uploading' | 'error';
}

export type ImageUploadItem =
	| PendingUpload
	| { id: string; fileName: string; status: 'uploaded'; imageId: number };

type Attachment = ImageUploadItem & { digest?: string };

export function useImageUploads(initialImages: ImageResponse[] = []) {
	const [items, setItems] = useState<Attachment[]>(() =>
		initialImages.map(({ imageId, fileName }, index) => ({
			id: `image-${imageId}`,
			fileName: fileName?.trim() || `첨부 이미지 ${index + 1}`,
			imageId,
			status: 'uploaded',
		})),
	);
	// 같은 렌더 사이에 끝난 비동기 작업도 직전 작업의 결과를 확인해야 한다.
	const latest = useRef(items);
	const checks = useRef(Promise.resolve());

	useLayoutEffect(() => {
		return () => {
			for (const item of latest.current) {
				if (item.status === 'uploading') item.controller.abort();
			}
		};
	}, []);

	function update(next: Attachment[]) {
		latest.current = next;
		setItems(next);
	}

	function replace(item: Attachment) {
		update(latest.current.map((entry) => (entry.id === item.id ? item : entry)));
	}

	function remove(id: string) {
		const item = latest.current.find((entry) => entry.id === id);
		if (item?.status === 'uploading') item.controller.abort();
		update(latest.current.filter((entry) => entry.id !== id));
	}

	function rejectDuplicate(id: string) {
		remove(id);
		toast.error('같은 이미지는 한 번만 첨부할 수 있어요.');
	}

	async function upload(
		item: PendingUpload,
		contentType: 'image/png' | 'image/jpeg',
		digest?: string,
	) {
		const { id, fileName, file, controller } = item;
		const imageId = await uploadImage(file, contentType, controller.signal);
		if (controller.signal.aborted) return;
		if (imageId === null) {
			replace({ ...item, digest, status: 'error' });
			return;
		}
		const hasSameId = latest.current.some(
			(other) => other.status === 'uploaded' && other.imageId === imageId,
		);
		if (hasSameId) {
			rejectDuplicate(id);
			return;
		}
		replace({ id, fileName, imageId, digest, status: 'uploaded' });
	}

	function enqueue(item: PendingUpload) {
		const { id, file, controller } = item;
		const contentType = file.type;
		const validType = contentType === 'image/jpeg' || contentType === 'image/png';
		if (!validType || !file.size || file.size > MAX_IMAGE_BYTES) {
			replace({ ...item, status: 'error' });
			return;
		}

		// 선택 순서대로 중복만 확인하고 업로드는 병렬로 진행한다.
		checks.current = checks.current.then(async () => {
			if (controller.signal.aborted) return;
			const digest = await getDigest(file);
			if (controller.signal.aborted) return;
			const hasSameContent =
				digest && latest.current.some((other) => other.id !== id && other.digest === digest);
			if (hasSameContent) {
				rejectDuplicate(id);
				return;
			}
			replace({ ...item, digest });
			upload(item, contentType, digest);
		});
	}

	function addFiles(files: File[]) {
		const added = files.map<PendingUpload>((file) => ({
			id: crypto.randomUUID(),
			fileName: file.name,
			file,
			controller: new AbortController(),
			status: 'uploading',
		}));
		update([...latest.current, ...added]);
		for (const item of added) enqueue(item);
	}

	function retry(id: string) {
		const item = latest.current.find((entry) => entry.id === id);
		if (item?.status !== 'error') return;
		const pending = { ...item, status: 'uploading' as const };
		replace(pending);
		enqueue(pending);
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
	try {
		const hash = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
		return Array.from(new Uint8Array(hash)).join(',');
	} catch {
		// 파일 내용을 비교할 수 없는 환경에서는 제출 시 서버가 중복을 검사한다.
		return;
	}
}

async function uploadImage(
	file: File,
	contentType: 'image/jpeg' | 'image/png',
	signal: AbortSignal,
): Promise<number | null> {
	try {
		const { data } = await image.createUpload({ contentType, size: file.size });
		if (signal.aborted) return null;
		const expiresAt = Date.parse(data?.expiresAt);
		if (!Number.isFinite(expiresAt) || !data?.uploadUrl || !data.uploadId) return null;
		if (expiresAt <= Date.now()) return null;

		const uploaded = await fetch(data.uploadUrl, {
			method: 'PUT',
			body: file,
			signal,
			headers: { 'Content-Type': contentType },
		});
		if (!uploaded.ok) return null;

		while (!signal.aborted && Date.now() < expiresAt) {
			const response = await image.completeUpload(data.uploadId);
			if (signal.aborted) return null;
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
