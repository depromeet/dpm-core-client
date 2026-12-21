'use client';

import { type UIEvent, useState } from 'react';
import { cn } from '@dpm-core/utils/cn';

import type { CoffeeChatHeroCard, UpcomingCoffeeChat } from '../_lib/coffee-chat-home';
import {
	ClosedHeroCard,
	OpenHeroCard,
	ReceivedHeroCard,
	UpcomingHeroCard,
} from './coffee-chat-hero-card';

/** 서버가 정한 case 한 장만 보여주고, 해당하는 카드가 없으면 영역을 숨겨요. */
export const CoffeeChatHeroSection = ({ heroCard }: { heroCard: CoffeeChatHeroCard }) => {
	switch (heroCard.case) {
		case 'UPCOMING':
			return <UpcomingCoffeeChatCarousel coffeeChats={heroCard.coffeeChats} />;
		case 'RECEIVED':
			return (
				<ReceivedHeroCard
					pendingCount={heroCard.pendingCount}
					pendingCoffeeChatId={heroCard.pendingCoffeeChatId}
				/>
			);
		case 'CLOSED':
			return <ClosedHeroCard />;
		case 'OPEN':
			return <OpenHeroCard openDipperCount={heroCard.openDipperCount} />;
		case 'NONE':
			return null;
	}
};

/** 확정된 커피챗이 여러 개면 가장 가까운 것부터 가로로 넘기고, 아래 점으로 위치를 보여줘요. */
const UpcomingCoffeeChatCarousel = ({ coffeeChats }: { coffeeChats: UpcomingCoffeeChat[] }) => {
	const [activeIndex, setActiveIndex] = useState(0);

	if (coffeeChats.length === 0) return null;
	if (coffeeChats.length === 1) return <UpcomingHeroCard coffeeChat={coffeeChats[0]} />;

	const handleScroll = (event: UIEvent<HTMLUListElement>) => {
		const { scrollLeft, clientWidth } = event.currentTarget;
		setActiveIndex(Math.round(scrollLeft / clientWidth));
	};

	return (
		<div className="flex flex-col items-center gap-3">
			<ul
				aria-label="다가오는 커피챗"
				onScroll={handleScroll}
				className="scrollbar-hide -mx-4 flex w-[calc(100%+2rem)] snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4"
			>
				{coffeeChats.map((coffeeChat, index) => (
					<li
						key={coffeeChat.coffeeChatId}
						aria-label={`${coffeeChats.length}개 중 ${index + 1}번째`}
						className="w-full shrink-0 snap-start"
					>
						<UpcomingHeroCard coffeeChat={coffeeChat} />
					</li>
				))}
			</ul>
			<div aria-hidden="true" className="flex gap-1">
				{coffeeChats.map((coffeeChat, index) => (
					<span
						key={coffeeChat.coffeeChatId}
						className={cn(
							'h-1.5 rounded-[3px] transition-all',
							index === activeIndex ? 'bg-coffeechat-navy w-4' : 'w-1.5 bg-gray-300',
						)}
					/>
				))}
			</div>
		</div>
	);
};
