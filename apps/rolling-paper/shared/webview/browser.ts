import { z } from 'zod';

const appPattern = /DPMApp\/(\d+\.\d+\.\d+)\s*\((\w+)(?:;\s*Insets=[^)]*)?\)/i;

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
	if (!match) {
		return {
			isApp: false,
			appVersion: null,
			platform: null,
		};
	}

	const [, appVersion, platform] = match;
	return {
		isApp: true,
		appVersion,
		platform: parseAppPlatform(platform.toLowerCase()),
	};
}
