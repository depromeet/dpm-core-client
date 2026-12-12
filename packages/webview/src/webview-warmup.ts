export const webviewWarmupKey = {
	rollingPaper: '/rolling-paper',
	rollingPaperInbox: '/rolling-paper?destination=inbox',
} as const;

export type WebViewWarmupKey = (typeof webviewWarmupKey)[keyof typeof webviewWarmupKey];
