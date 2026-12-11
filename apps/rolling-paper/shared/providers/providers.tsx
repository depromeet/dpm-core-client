import type { ReactNode } from 'react';

import { TanstckProvider } from '@/shared/tanstack';
import {
	AppConfigProvider,
	AppSessionBootstrap,
	BridgeProvider,
	type DPMAppInfo,
} from '@/shared/webview';

import { AnalyticsProvider, ProductionGoogleAnalytics } from './analytics-provider';
import { ToastProvider } from './toast-provider';

interface ProvidersProps {
	appConfig: DPMAppInfo;
	children: ReactNode;
}

export function Providers({ appConfig, children }: ProvidersProps) {
	return (
		<AnalyticsProvider>
			<AppConfigProvider config={appConfig}>
				<TanstckProvider>
					<BridgeProvider>
						<ToastProvider />
						<AppSessionBootstrap>
							<ProductionGoogleAnalytics />
							{children}
						</AppSessionBootstrap>
					</BridgeProvider>
				</TanstckProvider>
			</AppConfigProvider>
		</AnalyticsProvider>
	);
}
