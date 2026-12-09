import type { Ref } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { AppLayoutContent } from '@/shared/layout';

import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import { HomeSnowfall } from './home-snowfall';

const mailboxVideoSources = {
	hevc: '/mailbox-540-hevc-261206.mp4',
	webm: '/mailbox-540-vp9-261206.webm',
};

interface HomeHeroProps {
	mailboxFormat: MailBoxFormat;
	eventPeriod: string;
	mailboxVideoRef: Ref<HTMLVideoElement>;
	shouldPlayMailbox: boolean;
}

export function HomeHero({
	mailboxFormat,
	eventPeriod,
	mailboxVideoRef,
	shouldPlayMailbox,
}: HomeHeroProps) {
	return (
		<AppLayoutContent className="text-rp-label-kv items-center gap-3 pt-2 text-center">
			<HomeSnowfall />
			<div className="flex flex-col items-center gap-4 px-4">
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

			<video
				ref={mailboxVideoRef}
				aria-hidden="true"
				width={540}
				height={548}
				className="-z-2 h-auto w-full max-w-93.75"
				poster="/mailbox.webp"
				src={shouldPlayMailbox ? mailboxVideoSources[mailboxFormat] : undefined}
				autoPlay={shouldPlayMailbox}
				muted
				loop
				playsInline
			/>
		</AppLayoutContent>
	);
}
