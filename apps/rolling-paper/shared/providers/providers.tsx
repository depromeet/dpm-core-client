import type { ReactNode } from 'react';

import {
	AppConfigProvider,
	AppSessionBootstrap,
	BridgeProvider,
	type DPMAppInfo,
} from '@/shared/webview';

import { TanstckProvider } from './tanstack-provider';
import { ToastProvider } from './toast-provider';

interface ProvidersProps {
	appConfig: DPMAppInfo;
	children: ReactNode;
}

export function Providers({ appConfig, children }: ProvidersProps) {
	return (
		<AppConfigProvider config={appConfig}>
			<TanstckProvider>
				<BridgeProvider>
					<ToastProvider />
					<AppSessionBootstrap />
					{children}
				</BridgeProvider>
			</TanstckProvider>
		</AppConfigProvider>
	);
}
