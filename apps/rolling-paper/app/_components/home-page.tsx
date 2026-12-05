import type { MailBoxFormat } from '../_utils/get-mailbox-format';
import { HomeCta } from './home-cta';
import { HomeHeader } from './home-header';
import { HomeHero } from './home-hero';
import { HomeNotice } from './home-notice';
import { HomeParticipateGuide } from './home-participate-guide';

interface HomePageProps {
	mailboxFormat: MailBoxFormat;
}

export function HomePage({ mailboxFormat }: HomePageProps) {
	return (
		<div className="rp-wide-background flex flex-1 flex-col [--rp-wide-background-color:var(--color-rp-background-blush)]">
			<HomeHeader />
			<HomeHero mailboxFormat={mailboxFormat} />
			<div className="bg-rp-background-blush relative z-10 -mt-4 rounded-t-2xl shadow">
				<HomeParticipateGuide />
				<HomeNotice />
				<HomeCta />
			</div>
		</div>
	);
}
