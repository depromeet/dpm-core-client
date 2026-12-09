import type { Ref } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';
import { AppLayoutContent } from '@/shared/layout';
import { cn } from '@/shared/utils';

import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import styles from './home-page.module.css';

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
		<AppLayoutContent
			className={cn('text-rp-label-kv text-center', shouldPlayMailbox ? styles.fadeIn : null)}
		>
			<Snowfall />
			<Txt
				variant="caption1"
				weight="bold"
				className="bg-rp-cream-a14 mx-auto w-fit rounded-full px-2 py-1"
			>
				{eventPeriod}
			</Txt>
			<Txt variant="headline1" weight="bold" className="mx-auto my-2.5 w-fit whitespace-pre-line">
				메리크리스마스!
				<br />
				롤링페이퍼 쓰기
			</Txt>
			<Txt
				variant="body2"
				weight="medium"
				className="mx-auto w-fit wrap-break-word whitespace-pre-line"
			>
				디프만에서의 크리스마스를 기념해
				<br />
				말하지 못한 따뜻한 마음을 전해보세요
			</Txt>

			<video
				ref={mailboxVideoRef}
				aria-hidden="true"
				width={540}
				height={548}
				className="mx-auto h-auto w-full max-w-81.25"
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
