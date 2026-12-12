import { BASE_URL, type ApiResponse } from '@dpm-core/api';

import { HomeRollingPaperBanner } from './home-rolling-paper-banner';

const ROLLING_PAPER_BANNER_OPEN_AT = Date.parse('2026-12-14T00:00:00+09:00');

interface RollingPaperEventResponse {
	startAt: string;
	endAt: string;
	status: 'BEFORE' | 'OPEN' | 'CLOSED';
	serverNow: string;
}

export async function HomeRollingPaperBannerContainer() {
	if (Date.now() < ROLLING_PAPER_BANNER_OPEN_AT) {
		return null;
	}

	const eventStatus = await getRollingPaperEventStatus();

	return eventStatus === 'OPEN' ? <HomeRollingPaperBanner /> : null;
}

async function getRollingPaperEventStatus(): Promise<RollingPaperEventResponse['status'] | null> {
	try {
		const url = new URL('/v1/rolling-papers/event', BASE_URL);
		const response = await fetch(url, { cache: 'no-store' });

		if (!response.ok) {
			return null;
		}

		const event: ApiResponse<RollingPaperEventResponse> = await response.json();
		return event.data.status;
	} catch {
		return null;
	}
}
