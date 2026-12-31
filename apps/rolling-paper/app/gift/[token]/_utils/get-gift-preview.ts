import { cache } from 'react';

import { getApiErrorStatus } from '@/shared/api';
import { rollingPaperService } from '@/shared/api/rolling-paper';
import { isGiftToken } from '@/shared/invitation';

// 링크 미리보기는 비로그인 상태로 조회하고, 수령 여부는 로그인한 브라우저에서 확인함
export const getGiftPreview = cache(async (token: string) => {
	if (!isGiftToken(token)) {
		return null;
	}
	try {
		return await rollingPaperService.giftPreview(token);
	} catch (error) {
		if (getApiErrorStatus(error) === 404) {
			return null;
		}
		throw error;
	}
});
