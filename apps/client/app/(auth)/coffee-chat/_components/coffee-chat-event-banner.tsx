import Image from 'next/image';
import Link from 'next/link';

import eventLatte from '@/assets/images/coffee-chat/event-latte.svg';

import { type CoffeeChatEventBanner, MAX_EVENT_BANNERS } from '../_lib/coffee-chat-home';

interface CoffeeChatEventBannerListProps {
	banners: CoffeeChatEventBanner[];
}

/** 이벤트 배너가 없으면 영역을 숨기고, 여러 개면 가로로 넘겨요 (최대 3개). */
export const CoffeeChatEventBannerList = ({ banners }: CoffeeChatEventBannerListProps) => {
	const visibleBanners = banners.slice(0, MAX_EVENT_BANNERS);
	if (visibleBanners.length === 0) return null;

	if (visibleBanners.length === 1) {
		return <EventBannerItem banner={visibleBanners[0]} />;
	}

	return (
		<ul
			aria-label="이벤트"
			className="scrollbar-hide -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4"
		>
			{visibleBanners.map((banner) => (
				<li key={banner.bannerId} className="w-full shrink-0 snap-start">
					<EventBannerItem banner={banner} />
				</li>
			))}
		</ul>
	);
};

const EventBannerItem = ({ banner }: { banner: CoffeeChatEventBanner }) => (
	<Link
		href={banner.linkUrl}
		className="bg-coffeechat-event relative flex h-[68px] w-full items-center overflow-hidden rounded-2xl pr-4 pl-[66px]"
	>
		<Image
			src={banner.imageUrl ?? eventLatte}
			alt=""
			width={50}
			height={53}
			unoptimized={banner.imageUrl !== null}
			className="absolute top-1/2 left-1.5 -translate-y-1/2"
		/>
		<span className="flex min-w-0 flex-col gap-1">
			<span className="text-coffeechat-muted text-caption1 font-semibold">{banner.label}</span>
			<span className="truncate text-body2 font-bold text-gray-900">{banner.title}</span>
		</span>
	</Link>
);
