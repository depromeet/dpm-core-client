'use client';

import { useEffect } from 'react';
import { gaTrackMyPageEnter } from '@dpm-core/analytics';

export const MyPageTracker = () => {
	useEffect(() => {
		gaTrackMyPageEnter();
	}, []);

	return null;
};
