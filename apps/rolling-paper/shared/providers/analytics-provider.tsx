import type { PropsWithChildren } from 'react';

import { env } from '../config';
import { Clarity } from './clarity';
import { GoogleAnalytics } from './google-analytics';

const isVercelProduction = env.VERCEL_ENV === 'production';

const CLARITY_PROJECT_ID = 'zqflbfg89d';

export function AnalyticsProvider({ children }: PropsWithChildren) {
	if (isVercelProduction) {
		return <Clarity projectId={CLARITY_PROJECT_ID}>{children}</Clarity>;
	}

	return children;
}

export function ProductionGoogleAnalytics() {
	return isVercelProduction ? <GoogleAnalytics /> : null;
}
