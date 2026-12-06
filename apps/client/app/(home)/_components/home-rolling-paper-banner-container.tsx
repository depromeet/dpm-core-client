import { BASE_URL, type ApiResponse } from '@dpm-core/api';

import { HomeRollingPaperBanner } from './home-rolling-paper-banner';

interface RollingPaperEventResponse {
	startAt: string;
	endAt: string;
	status: 'BEFORE' | 'OPEN' | 'CLOSED';
	serverNow: string;
}

export async function HomeRollingPaperBannerContainer() {
	const eventStatus = await getRollingPaperEventStatus();

	return eventStatus === 'OPEN' ? <HomeRollingPaperBanner /> : null;
}

async function getRollingPaperEventStatus(): Promise<RollingPaperEventResponse['status'] | null> {
	try {
		const url = new URL('/v3/rolling-papers/event', BASE_URL);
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
