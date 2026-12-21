const DPM_APP_UA_REGEX =
	/DPMApp\/(\d+\.\d+\.\d+)\s*\((\w+)(?:;\s*Insets=(\d+),(\d+),(\d+),(\d+))?\)/i;

interface SafeAreaInsets {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

const DEFAULT_SAFE_AREA_INSETS: SafeAreaInsets = { top: 0, right: 0, bottom: 0, left: 0 };

export interface DPMAppInfo {
	isApp: boolean;
	appVersion: string | null;
	platform: AppPlatform | null;
	safeAreaInsets: SafeAreaInsets;
}

export type AppPlatform = 'ios' | 'android';

export function parseAppPlatform(value: string | null | undefined): AppPlatform | null {
	if (value === 'ios') return 'ios';
	if (value === 'android') return 'android';
	return null;
}

export function parseSafeAreaInsets(value: string | null | undefined): SafeAreaInsets {
	if (!value) return DEFAULT_SAFE_AREA_INSETS;
	const parts = value.split(',').map(Number);
	if (parts.length !== 4 || parts.some(Number.isNaN)) return DEFAULT_SAFE_AREA_INSETS;
	return { top: parts[0], right: parts[1], bottom: parts[2], left: parts[3] };
}

export function parseAppHeaders(userAgent: string) {
	const match = userAgent.match(DPM_APP_UA_REGEX);
	if (!match) return null;

	return {
		isApp: 'true',
		version: match[1],
		platform: match[2].toLowerCase(),
		safeAreaInsets: match[3] ? `${match[3]},${match[4]},${match[5]},${match[6]}` : '0,0,0,0',
	};
}
