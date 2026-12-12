'use client';

import { useEffect, useState } from 'react';
import { GoogleAnalytics as NextGoogleAnalytics } from '@next/third-parties/google';

import { withRollingPaperAcquisition } from '@/shared/analytics/acquisition';
import { useAppConfig } from '@/shared/webview';
import { useAppWebViewActive } from '@/shared/webview/app-session-bootstrap';

const GA_MEASUREMENT_ID = 'G-PY3XXWJ5DZ';

export function GoogleAnalytics() {
	const { isApp } = useAppConfig();
	const isAppWebViewActive = useAppWebViewActive();
	const [isAppEntryReady, setIsAppEntryReady] = useState(false);

	useEffect(() => {
		if (!isApp || !isAppWebViewActive) {
			return;
		}

		let cancelled = false;
		queueMicrotask(() => {
			if (cancelled) {
				return;
			}
			const entryUrl = new URL(window.location.href);
			const taggedUrl = withRollingPaperAcquisition(entryUrl, 'app');
			if (taggedUrl !== entryUrl) {
				window.history.replaceState(window.history.state, '', taggedUrl);
			}
			setIsAppEntryReady(true);
		});
		return () => {
			cancelled = true;
		};
	}, [isApp, isAppWebViewActive]);

	return !isApp || isAppEntryReady ? <NextGoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null;
}
