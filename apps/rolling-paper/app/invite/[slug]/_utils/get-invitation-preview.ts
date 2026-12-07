import { cache } from 'react';

import { api } from '@/shared/api';
import type { BaseResponse } from '@/shared/api/instance';
import type { InvitationPreviewResponse } from '@/shared/api/rolling-paper';

export const getInvitationPreview = cache(
	async (slug: string, accessToken?: string): Promise<InvitationPreviewResponse | null> => {
		const response = await api.get<BaseResponse<InvitationPreviewResponse>>(
			`v1/rolling-papers/invites/${encodeURIComponent(slug)}`,
			{
				context: { accessToken },
				cache: 'no-store',
				throwHttpErrors: false,
			},
		);

		if (response.status === 404) {
			return null;
		}

		const shouldRetryAnonymously = response.status === 401 && Boolean(accessToken);
		if (shouldRetryAnonymously) {
			return getInvitationPreview(slug);
		}

		const shouldConfirmMissingInvitation = response.status === 500 && Boolean(accessToken);
		if (shouldConfirmMissingInvitation && (await getInvitationPreview(slug)) === null) {
			return null;
		}

		if (!response.ok) {
			throw new Error(`Invitation preview request failed: ${response.status}`);
		}

		const { data } = await response.json();
		return data;
	},
);
