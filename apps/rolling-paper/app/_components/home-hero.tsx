import type { Ref } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';
import { cn } from '@/shared/utils';

import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import styles from './home-hero.module.css';

const mailboxVideoSources = {
	hevc: { src: '/mailbox-540-hevc-261206.mp4', type: 'video/mp4; codecs="hvc1"' },
	webm: { src: '/mailbox-540-vp9-261206.webm', type: 'video/webm; codecs="vp9"' },
};

interface HomeHeroProps {
	mailboxFormat: MailBoxFormat;
	isDeeper: boolean;
	eventPeriod: string;
	mailboxVideoRef: Ref<HTMLVideoElement>;
}

export function HomeHero({ mailboxFormat, isDeeper, eventPeriod, mailboxVideoRef }: HomeHeroProps) {
	const title = `메리크리스마스!\n${isDeeper ? '롤링페이퍼 쓰기' : '롤링페이퍼 주고받기'}`;
	const description = isDeeper
		? '디프만에서의 크리스마스를 기념해\n말하지 못한 따뜻한 마음을 전해보세요'
		: '올해 고마웠던 사람들에게 초대장을 보내고\n따뜻한 마음을 주고받아 보세요';

	return (
		<div className={cn(styles.hero, 'rp-wide-background text-rp-label-kv text-center')}>
			<Snowfall />
			<Txt
				variant="caption1"
				weight="bold"
				className="bg-rp-cream-a14 mx-auto w-fit rounded-full px-2 py-1"
			>
				{eventPeriod}
			</Txt>
			<Txt variant="headline1" weight="bold" className="mx-auto my-2.5 w-fit whitespace-pre-line">
				{title}
			</Txt>
			<Txt
				variant="body2"
				weight="medium"
				className="mx-auto w-fit wrap-break-word whitespace-pre-line"
			>
				{description}
			</Txt>

			<video
				ref={mailboxVideoRef}
				aria-hidden="true"
				width={540}
				height={548}
				className="mx-auto h-auto w-full max-w-81.25"
				poster="/mailbox.webp"
				autoPlay
				muted
				loop
				playsInline
			>
				<source {...mailboxVideoSources[mailboxFormat]} />
			</video>
		</div>
	);
}
