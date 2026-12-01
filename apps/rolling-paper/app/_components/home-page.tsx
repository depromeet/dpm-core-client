import { HomeCta } from './home-cta';
import { HomeHero, type HomeHeroProps } from './home-hero';
import { HomeNotice } from './home-notice';
import { HomeParticipateGuide } from './home-participate-guide';

export function HomePage({ mailboxFormat }: HomeHeroProps = {}) {
	return (
		<div className="bg-christmas-pink flex flex-1 flex-col">
			<HomeHero mailboxFormat={mailboxFormat} />
			<div className="bg-christmas-pink relative z-10 -mt-4 rounded-t-2xl">
				<HomeParticipateGuide />
				<HomeNotice />
			</div>
			<HomeCta />
		</div>
	);
}
