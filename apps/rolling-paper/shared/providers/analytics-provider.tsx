import type { PropsWithChildren } from 'react';
import { GoogleAnalytics } from '@next/third-parties/google';

import { env } from '../config';
import { RollingPaperClarityAdapter } from './rolling-paper-clarity-adapter';

const isVercelProduction = env.VERCEL_ENV === 'production';

const CLARITY_PROJECT_ID = 'zqflbfg89d';

export function AnalyticsProvider({ children }: PropsWithChildren) {
	if (isVercelProduction) {
		return (
			<>
				<RollingPaperClarityAdapter projectId={CLARITY_PROJECT_ID}>
					{children}
				</RollingPaperClarityAdapter>
				<GoogleAnalytics gaId="G-PY3XXWJ5DZ" />
			</>
		);
	}

	return children;
}
