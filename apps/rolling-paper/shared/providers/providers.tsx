import type { ReactNode } from 'react';
import { GoogleAnalytics } from '@next/third-parties/google';

import { TanstckProvider } from '@/shared/tanstack';
import {
	AppConfigProvider,
	AppSessionBootstrap,
	BridgeProvider,
	type DPMAppInfo,
} from '@/shared/webview';

import { ToastProvider } from './toast-provider';

interface ProvidersProps {
	appConfig: DPMAppInfo;
	children: ReactNode;
}

const isVercelProduction = process.env.VERCEL_ENV === 'production';

export function Providers({ appConfig, children }: ProvidersProps) {
	return (
		<>
			<AppConfigProvider config={appConfig}>
				<TanstckProvider>
					<BridgeProvider>
						<ToastProvider />
						<AppSessionBootstrap>{children}</AppSessionBootstrap>
					</BridgeProvider>
				</TanstckProvider>
			</AppConfigProvider>
			{isVercelProduction ? <GoogleAnalytics gaId="G-PY3XXWJ5DZ" /> : null}
		</>
	);
}
