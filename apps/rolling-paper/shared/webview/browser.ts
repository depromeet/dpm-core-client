import { type AppPlatform, parseAppPlatform } from '@dpm-core/webview';

const appPattern = /DPMApp\/(\d+\.\d+\.\d+)\s*\((\w+)(?:;\s*Insets=[^)]*)?\)/i;

export function isRollingPaperWarmupUserAgent(userAgent: string) {
	return userAgent.includes(' DPMRollingPaperWarmup');
}

export interface DPMAppInfo {
	isApp: boolean;
	appVersion: string | null;
	platform: AppPlatform | null;
}

export function parseDPMAppUserAgent(userAgent: string): DPMAppInfo {
	const match = userAgent.match(appPattern);
	const [, appVersion, platform] = match ?? [];

	return {
		isApp: match !== null,
		appVersion: appVersion ?? null,
		platform: parseAppPlatform(platform?.toLowerCase()),
	};
}
