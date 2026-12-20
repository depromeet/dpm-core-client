import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@dpm-core/utils/cn';

import { MyCoffeeChatIcon, NotificationIcon } from '@/components/coffee-chat/icons';

import {
	COFFEE_CHAT_ROUTES,
	COFFEE_CHAT_TAB_LABELS,
	COFFEE_CHAT_TABS,
	type CoffeeChatTab,
} from '../_lib/coffee-chat-home';

interface CoffeeChatAppBarProps {
	selectedTab: CoffeeChatTab;
	onSelectTab: (tab: CoffeeChatTab) => void;
	hasUnreadNotification: boolean;
}

export const CoffeeChatAppBar = ({
	selectedTab,
	onSelectTab,
	hasUnreadNotification,
}: CoffeeChatAppBarProps) => (
	<header className="flex h-12 shrink-0 items-center justify-between bg-white px-4">
		<div role="tablist" aria-label="커뮤니티" className="flex gap-4">
			{COFFEE_CHAT_TABS.map((tab) => {
				const isSelected = tab === selectedTab;
				return (
					<button
						key={tab}
						type="button"
						role="tab"
						id={getCoffeeChatTabId(tab)}
						aria-selected={isSelected}
						aria-controls={getCoffeeChatPanelId(tab)}
						onClick={() => onSelectTab(tab)}
						className={cn(
							'cursor-pointer text-title1 transition-colors',
							isSelected ? 'font-bold text-gray-800' : 'font-semibold text-gray-300',
						)}
					>
						{COFFEE_CHAT_TAB_LABELS[tab]}
					</button>
				);
			})}
		</div>
		<nav aria-label="커피챗 바로가기" className="flex items-center gap-3.5">
			<AppBarIconLink href={COFFEE_CHAT_ROUTES.my} label="내 커피챗">
				<MyCoffeeChatIcon />
			</AppBarIconLink>
			<AppBarIconLink
				href={COFFEE_CHAT_ROUTES.notifications}
				label={hasUnreadNotification ? '알림, 안 읽은 알림 있음' : '알림'}
				hasDot={hasUnreadNotification}
			>
				<NotificationIcon />
			</AppBarIconLink>
		</nav>
	</header>
);

export const getCoffeeChatTabId = (tab: CoffeeChatTab) => `coffee-chat-tab-${tab}`;
export const getCoffeeChatPanelId = (tab: CoffeeChatTab) => `coffee-chat-panel-${tab}`;

const AppBarIconLink = ({
	href,
	label,
	hasDot = false,
	children,
}: {
	href: string;
	label: string;
	hasDot?: boolean;
	children: ReactNode;
}) => (
	<Link
		href={href}
		aria-label={label}
		className="relative flex size-7 items-center justify-center text-gray-800"
	>
		{children}
		{hasDot ? (
			<span
				aria-hidden="true"
				className="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-red-500 ring-[1.5px] ring-white"
			/>
		) : null}
	</Link>
);
