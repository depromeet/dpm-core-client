'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { toast } from '@dpm-core/shared';

import { SafeAreaAppLayout } from '@/components/app-layout';

import {
	type CoffeeChatEventBanner,
	type CoffeeChatHomeSummary,
	type CoffeeChatTab,
	type FetchOpenDippers,
	isCoffeeChatTab,
} from '../_lib/coffee-chat-home';
import { COFFEE_CHAT_RESPONSE_TOASTS, isCoffeeChatResponseToast } from '../_lib/received-request';
import { CoffeeChatAppBar, getCoffeeChatPanelId, getCoffeeChatTabId } from './coffee-chat-app-bar';
import { CoffeeChatDipperSection } from './coffee-chat-dipper-section';
import { CoffeeChatEventBannerList } from './coffee-chat-event-banner';
import { CoffeeChatHeroSection } from './coffee-chat-hero-section';

interface CoffeeChatScreenProps {
	/** 불러오는 중이면 비어 있어요. */
	summary: CoffeeChatHomeSummary | undefined;
	/** 홈 요약을 불러오지 못했으면 상단 카드 영역을 숨겨요. */
	isSummaryError?: boolean;
	banners?: CoffeeChatEventBanner[];
	fetchOpenDippers?: FetchOpenDippers;
}

export const CoffeeChatScreen = ({
	summary,
	isSummaryError = false,
	banners = [],
	fetchOpenDippers,
}: CoffeeChatScreenProps) => {
	const { selectedTab, handleSelectTab } = useCoffeeChatTab();
	useResponseToast();

	return (
		<SafeAreaAppLayout className="h-dvh bg-white">
			<CoffeeChatAppBar
				selectedTab={selectedTab}
				onSelectTab={handleSelectTab}
				hasUnreadNotification={summary?.hasUnreadNotification ?? false}
			/>
			<main className="scrollbar-hide flex-1 overflow-auto">
				{selectedTab === 'coffee-chat' ? (
					<TabPanel tab="coffee-chat" className="flex flex-col gap-6 px-4 pt-5 pb-10">
						<div className="flex flex-col gap-3 empty:hidden">
							<CoffeeChatEventBannerList banners={banners} />
							{summary ? <CoffeeChatHeroSection heroCard={summary.heroCard} /> : null}
							{!summary && !isSummaryError ? <HeroCardSkeleton /> : null}
						</div>
						<CoffeeChatDipperSection fetchOpenDippers={fetchOpenDippers} />
					</TabPanel>
				) : (
					<TabPanel tab="meetup" className="flex h-full items-center justify-center px-4">
						<p className="text-body1 font-semibold text-label-assistive">모임은 준비 중이에요</p>
					</TabPanel>
				)}
			</main>
		</SafeAreaAppLayout>
	);
};

/**
 * 탭 전환은 화면 이동 없이 같은 스택 안에서 바꿔요.
 * 고른 탭을 주소에 남겨서(`replace`) 다른 화면에 다녀와도 마지막 탭으로 돌아와요.
 */
const useCoffeeChatTab = () => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const tabParam = searchParams.get('tab');
	const [selectedTab, setSelectedTab] = useState<CoffeeChatTab>(
		isCoffeeChatTab(tabParam) ? tabParam : 'coffee-chat',
	);

	const handleSelectTab = (tab: CoffeeChatTab) => {
		if (tab === selectedTab) return;
		setSelectedTab(tab);
		const params = new URLSearchParams(searchParams.toString());
		if (tab === 'coffee-chat') params.delete('tab');
		else params.set('tab', tab);
		const query = params.toString();
		router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
	};

	return { selectedTab, handleSelectTab };
};

/**
 * 받은 신청에 응답하고 홈으로 오면 `?toast=accepted`처럼 넘어온 결과를 토스트로 알려줘요.
 * 새로고침하거나 뒤로 와도 다시 뜨지 않게 주소에서 지워요.
 */
/** 응답 결과 토스트는 2초 뒤 사라져요. (SEC-05-F05) */
const RESPONSE_TOAST_DURATION_MS = 2000;

const useResponseToast = () => {
	const router = useRouter();
	const pathname = usePathname();
	const searchParams = useSearchParams();
	const toastParam = searchParams.get('toast');
	// 개발 모드에서 effect가 두 번 돌아도 토스트는 한 번만 띄워요.
	const shownToastRef = useRef<string | null>(null);

	useEffect(() => {
		if (!isCoffeeChatResponseToast(toastParam) || shownToastRef.current === toastParam) return;
		shownToastRef.current = toastParam;
		toast.success(COFFEE_CHAT_RESPONSE_TOASTS[toastParam], {
			duration: RESPONSE_TOAST_DURATION_MS,
		});

		const nextParams = new URLSearchParams(searchParams.toString());
		nextParams.delete('toast');
		const query = nextParams.toString();
		router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
	}, [pathname, router, searchParams, toastParam]);
};

const TabPanel = ({
	tab,
	className,
	children,
}: {
	tab: CoffeeChatTab;
	className?: string;
	children: ReactNode;
}) => (
	<section
		role="tabpanel"
		id={getCoffeeChatPanelId(tab)}
		aria-labelledby={getCoffeeChatTabId(tab)}
		className={className}
	>
		{children}
	</section>
);

const HeroCardSkeleton = () => (
	<output
		aria-label="상단 카드를 불러오는 중"
		className="block h-[170px] w-full animate-pulse rounded-[20px] bg-gray-100"
	/>
);
