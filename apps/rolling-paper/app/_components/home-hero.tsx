import Image from 'next/image';
import { useState, type Ref } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { AppLayoutContent } from '@/shared/layout';
import { cn } from '@/shared/utils';

import { HomeSnowfall } from './home-snowfall';

interface HomeHeroProps {
	eventPeriod: string;
	mailboxPosterRef: Ref<HTMLImageElement>;
	shouldAnimateMailbox: boolean;
}

export function HomeHero({ eventPeriod, mailboxPosterRef, shouldAnimateMailbox }: HomeHeroProps) {
	const [isMailboxLoaded, setIsMailboxLoaded] = useState(false);
	const showAnimatedMailbox = shouldAnimateMailbox && isMailboxLoaded;

	return (
		<AppLayoutContent className="text-rp-label-kv h-full items-center justify-between gap-2 text-center">
			<HomeSnowfall />
			<div className="flex shrink-0 flex-col items-center gap-4 px-4">
				<Txt
					variant="caption1"
					weight="semibold"
					className="bg-rp-cream-a14 rounded-full px-2 py-1"
				>
					{eventPeriod}
				</Txt>
				<Txt variant="headline1" weight="bold">
					메리크리스마스!
					<br />
					롤링페이퍼 쓰기
				</Txt>
				<Txt variant="body2" weight="medium">
					디프만에서의 크리스마스를 기념해
					<br />
					말하지 못한 따뜻한 마음을 전해보세요
				</Txt>
			</div>

			<div className="relative -z-2 min-h-0 w-full max-w-107.75 flex-[0_1_450px]">
				<Image
					ref={mailboxPosterRef}
					src="/mailbox-first-frame.webp"
					alt=""
					width={375}
					height={380}
					className={cn(
						'absolute inset-0 h-full w-full object-contain object-bottom',
						showAnimatedMailbox && 'invisible',
					)}
					loading="eager"
					fetchPriority="high"
					unoptimized
				/>
				{shouldAnimateMailbox ? (
					<Image
						src="/mailbox.gif"
						alt=""
						width={375}
						height={380}
						className={cn(
							'absolute inset-0 h-full w-full object-contain object-bottom',
							!showAnimatedMailbox && 'invisible',
						)}
						loading="eager"
						unoptimized
						onLoad={(event) => setIsMailboxLoaded(event.currentTarget.naturalWidth > 0)}
						onError={() => setIsMailboxLoaded(false)}
					/>
				) : null}
			</div>
		</AppLayoutContent>
	);
}
