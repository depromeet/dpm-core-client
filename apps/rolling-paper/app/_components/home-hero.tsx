import { Txt } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';
import { cn } from '@/shared/utils';

import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import { HomeHeader } from './home-header';
import styles from './home-hero.module.css';

const mailboxVideoSources = {
	hevc: { src: '/mailbox-540-hevc.mp4', type: 'video/mp4; codecs="hvc1"' },
	webm: { src: '/mailbox-540.webm', type: 'video/webm; codecs="vp9"' },
};

interface HomeHeroProps {
	mailboxFormat: MailBoxFormat;
}

export function HomeHero({ mailboxFormat }: HomeHeroProps) {
	return (
		<div className={cn(styles.hero, 'rp-wide-background text-rp-label-kv text-center')}>
			<Snowfall />
			<HomeHeader />
			<Txt
				variant="caption1"
				weight="bold"
				className="bg-rp-cream-a14 mx-auto w-fit rounded-full px-2 py-1"
			>
				{/* TODO: 날짜 수정하기 */}
				11.24 - 12.25
			</Txt>
			<Txt variant="headline1" weight="bold" className="mx-auto my-2.5 w-fit">
				메리크리스마스!
				<br />
				롤링페이퍼 쓰기
			</Txt>
			<Txt variant="body2" weight="medium" className="mx-auto w-fit">
				디프만에서의 크리스마스를 기념해
				<br />
				말하지 못한 따뜻한 마음을 전해보세요
			</Txt>

			<video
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
