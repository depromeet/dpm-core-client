import type { Metadata, Viewport } from 'next';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { isHTTPError } from 'ky';

import { api, type BaseResponse } from '@/shared/api/instance';
import { isTransientQueryError } from '@/shared/api/query-error';
import { type MyInfoResponse, rollingPaperQueries } from '@/shared/api/rolling-paper';
import { accessCookieName, refreshCookieName } from '@/shared/api/session-cookie';
import { AppLayout } from '@/shared/layout';
import { getQueryClient } from '@/shared/tanstack';
import { cn } from '@/shared/utils';
import { isRollingPaperWarmupUserAgent, parseDPMAppUserAgent } from '@/shared/webview/browser';

import { HomePage } from './_components';
import styles from './_components/home-page.module.css';

const homeUrl = 'https://rolling-paper.depromeet.com/';
const title = '디프만 롤링페이퍼';
const description =
	'메리 크리스마스! 우리 서로 롤링페이퍼에 한 줄씩 남길래? 다른 친구들한테도 링크 보내고 같이 채워봐~';

export const metadata: Metadata = {
	description,
	alternates: { canonical: homeUrl },
	robots: null,
	openGraph: {
		type: 'website',
		locale: 'ko_KR',
		siteName: title,
		title,
		description,
		url: homeUrl,
		images: [
			{
				url: new URL('/og-image.png', homeUrl),
				width: 1200,
				height: 630,
				type: 'image/png',
				alt: title,
			},
		],
	},
};

export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#02071c' };

const eventDateFormatter = new Intl.DateTimeFormat('en-US', {
	timeZone: 'Asia/Seoul',
	month: '2-digit',
	day: '2-digit',
});

interface PageProps {
	searchParams: Promise<{ authenticated?: string | string[]; isNewUser?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
	const { authenticated, isNewUser } = await searchParams;
	// OAuth 서버가 홈으로 복귀시킨 경우에도 전용 라우트에서 로그인 결과를 처리함
	if (authenticated === 'true' || authenticated === 'false') {
		const params = new URLSearchParams({ authenticated });
		if (isNewUser === 'true' || isNewUser === 'false') {
			params.set('isNewUser', isNewUser);
		}
		redirect(`/redirect?${params}`);
	}

	const queryClient = getQueryClient();
	const [event, cookieStore, requestHeaders] = await Promise.all([
		queryClient.query(rollingPaperQueries.event),
		cookies(),
		headers(),
	]);
	const accessToken = cookieStore.get(accessCookieName)?.value;
	const userAgent = requestHeaders.get('user-agent') ?? '';
	const isWarmup = isRollingPaperWarmupUserAgent(userAgent);

	// 액세스 토큰이 있으면 SSR에서 내 정보를 조회해 브라우저에 전달함
	if (accessToken && !isWarmup) {
		try {
			await queryClient.query({
				...rollingPaperQueries.myInfo,
				retry: false,
				queryFn: async () => {
					const { data } = await api
						.get<BaseResponse<MyInfoResponse>>('v1/rolling-papers/me', {
							context: { accessToken },
							cache: 'no-store',
							redirect: 'error',
						})
						.json();
					return data;
				},
			});
		} catch (error) {
			// 서버에서 조회하지 못한 로그인 정보는 브라우저에서 세션 갱신을 포함해 다시 확인한다.
			if (!isHTTPError(error) && !isTransientQueryError(error)) {
				throw error;
			}
		}
	}
	// 두 토큰이 모두 없는 일반 웹 진입만 비로그인으로 초기화함
	// 앱 웹뷰는 브릿지에서 세션 전달을 처리한 뒤 내 정보를 조회함
	else if (!accessToken && !cookieStore.has(refreshCookieName)) {
		if (!parseDPMAppUserAgent(userAgent).isApp) {
			queryClient.setQueryData(rollingPaperQueries.myInfo.queryKey, null);
		}
	}

	const initialMember = queryClient.getQueryData(rollingPaperQueries.myInfo.queryKey);
	const hasTwoActions = event.status !== 'BEFORE' && Boolean(initialMember);
	const startDate = eventDateFormatter.format(new Date(event.startAt)).replace('/', '.');
	const endDate = eventDateFormatter.format(new Date(event.endAt)).replace('/', '.');

	return (
		<AppLayout
			className={cn(
				'bg-rp-blush-50 [--app-layout-document-color:var(--color-rp-night-950)]',
				styles.home,
				hasTwoActions && styles.twoActions,
			)}
		>
			<HydrationBoundary state={dehydrate(queryClient)}>
				<HomePage
					eventStatus={event.status}
					eventPeriod={`${startDate} – ${endDate}`}
					initialMember={initialMember}
					isWarmup={isWarmup}
				/>
			</HydrationBoundary>
		</AppLayout>
	);
}
