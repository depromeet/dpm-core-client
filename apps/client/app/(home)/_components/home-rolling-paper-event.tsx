import { HomeRollingPaperBannerContainer } from './home-rolling-paper-banner-container';

const EVENT_START = Date.parse('2026-12-14T00:00:00+09:00');
const EVENT_END = Date.parse('2027-01-01T00:00:00+09:00');

function isEventPeriod() {
	const now = Date.now();
	return EVENT_START <= now && now < EVENT_END;
}

export function HomeRollingPaperEvent() {
	if (!isEventPeriod()) return null;

	return <HomeRollingPaperBannerContainer />;
}
