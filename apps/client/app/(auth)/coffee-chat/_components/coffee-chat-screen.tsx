'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { type ReactNode, useState } from 'react';

import { SafeAreaAppLayout } from '@/components/app-layout';

import {
	type CoffeeChatEventBanner,
	type CoffeeChatHomeSummary,
	type CoffeeChatTab,
	type FetchOpenDippers,
	isCoffeeChatTab,
} from '../_lib/coffee-chat-home';
import { CoffeeChatAppBar, getCoffeeChatPanelId, getCoffeeChatTabId } from './coffee-chat-app-bar';
import { CoffeeChatDipperSection } from './coffee-chat-dipper-section';
import { CoffeeChatEventBannerList } from './coffee-chat-event-banner';
import { CoffeeChatHeroSection } from './coffee-chat-hero-section';

interface CoffeeChatScreenProps {
	summary: CoffeeChatHomeSummary;
	banners: CoffeeChatEventBanner[];
	fetchOpenDippers: FetchOpenDippers;
}

export const CoffeeChatScreen = ({ summary, banners, fetchOpenDippers }: CoffeeChatScreenProps) => {
	const { selectedTab, handleSelectTab } = useCoffeeChatTab();

	return (
		<SafeAreaAppLayout className="h-dvh bg-white">
			<CoffeeChatAppBar
				selectedTab={selectedTab}
				onSelectTab={handleSelectTab}
				hasUnreadNotification={summary.hasUnreadNotification}
			/>
			<main className="scrollbar-hide flex-1 overflow-auto">
				{selectedTab === 'coffee-chat' ? (
					<TabPanel tab="coffee-chat" className="flex flex-col gap-6 px-4 pt-5 pb-10">
						<div className="flex flex-col gap-3">
							<CoffeeChatEventBannerList banners={banners} />
							<CoffeeChatHeroSection heroCard={summary.heroCard} />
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
		router.replace(tab === 'coffee-chat' ? pathname : `${pathname}?tab=${tab}`, { scroll: false });
	};

	return { selectedTab, handleSelectTab };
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
