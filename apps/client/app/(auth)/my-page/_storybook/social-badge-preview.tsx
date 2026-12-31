import { type ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { SocialBadge } from '@dpm-core/api';

import { getMySocialBadgesQuery } from '@/remotes/queries/member';

export const MOCK_SOCIAL_BADGES: SocialBadge[] = [
	{ type: 'GITHUB', url: 'https://github.com/gildong' },
	{ type: 'LINKEDIN', url: 'https://www.linkedin.com/in/gildong' },
	{ type: 'BEHANCE', url: 'https://www.behance.net/gildong' },
	{ type: 'GENERAL', url: 'https://velog.io/@gildong' },
	{ type: 'NOTION', url: 'https://gildong.notion.site/portfolio-2026-product-design' },
];

export const makeSocialBadgesResponse = (badges: SocialBadge[]) => ({
	status: 'OK',
	message: '요청에 성공했습니다',
	code: 'GLOBAL-200-01',
	data: { badges },
});

interface SocialBadgeCaseProps {
	/** 없으면 조회 요청을 그대로 보내요. */
	badges?: SocialBadge[];
	children: ReactNode;
}

/** 스토리를 열거나 다시 실행할 때마다 새 쿼리 캐시로 시작해요. */
export const SocialBadgeCase = ({ badges, children }: SocialBadgeCaseProps) => {
	const [queryClient] = useState(() => {
		const client = new QueryClient({
			defaultOptions: { queries: { retry: false, staleTime: Infinity } },
		});
		if (badges) {
			client.setQueryData(getMySocialBadgesQuery.queryKey, makeSocialBadgesResponse(badges));
		}
		return client;
	});
	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};
