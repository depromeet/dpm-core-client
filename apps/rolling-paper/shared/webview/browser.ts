import { z } from 'zod';

const appPattern = /DPMApp\/(\d+\.\d+\.\d+)\s*\((\w+)(?:;\s*Insets=[^)]*)?\)/i;

export function isRollingPaperWarmupUserAgent(userAgent: string) {
	return userAgent.includes(' DPMRollingPaperWarmup');
}

const platformSchema = z.enum(['ios', 'android']);

type AppPlatform = z.infer<typeof platformSchema>;

export interface DPMAppInfo {
	isApp: boolean;
	appVersion: string | null;
	platform: AppPlatform | null;
}

function parseAppPlatform(value: string | null | undefined): AppPlatform | null {
	const parsed = platformSchema.safeParse(value);
	return parsed.success ? parsed.data : null;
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
