export const webviewWarmupKey = {
	rollingPaper: '/rolling-paper',
} as const;

export type WebViewWarmupKey = (typeof webviewWarmupKey)[keyof typeof webviewWarmupKey];
