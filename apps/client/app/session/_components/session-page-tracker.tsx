'use client';

import { useEffect } from 'react';
import { gaTrackSessionEnter } from '@dpm-core/analytics';

export const SessionPageTracker = () => {
	useEffect(() => {
		gaTrackSessionEnter('session-list');
	}, []);

	return null;
};
