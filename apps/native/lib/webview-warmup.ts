import { useSyncExternalStore } from 'react';
import { webviewWarmupKey, type WebViewWarmupKey } from '@dpm-core/webview';

import { getRollingPaperUrl } from './rolling-paper-session';

type RouteParams = Record<string, string | string[] | undefined>;

const warmupScreens = {
	[webviewWarmupKey.rollingPaper]: {
		getUrl: getRollingPaperUrl,
		canActivate: ({ rollingPaperId, notificationId }: RouteParams) =>
			!rollingPaperId && !notificationId,
	},
} as const satisfies Record<
	WebViewWarmupKey,
	{
		getUrl: () => URL | null;
		canActivate: (params: RouteParams) => boolean;
	}
>;

interface WebViewWarmup {
	id: string;
	key: WebViewWarmupKey;
	url: URL;
}

let nextId = 0;
let warmup: WebViewWarmup | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function getSnapshot() {
	return warmup;
}

export function useWebViewWarmup() {
	return useSyncExternalStore(subscribe, getSnapshot);
}

export function getWebViewWarmupRoute(key: WebViewWarmupKey) {
	if (warmup?.key !== key) {
		return;
	}

	return { pathname: key, params: { warmupId: warmup.id } };
}

export function getVisibleWebViewWarmupId(
	entry: WebViewWarmup | null,
	pathname: string,
	params: RouteParams,
) {
	if (!entry || entry.id !== params.warmupId) {
		return;
	}

	const screen = warmupScreens[entry.key];
	if (entry.key === pathname && screen.canActivate(params)) {
		return entry.id;
	}
}

export function prepareWebViewWarmup(key: WebViewWarmupKey) {
	if (warmup || typeof key !== 'string' || !Object.hasOwn(warmupScreens, key)) {
		return;
	}

	const url = warmupScreens[key].getUrl();
	if (!url) {
		return;
	}

	warmup = { id: String(++nextId), key, url };
	listeners.forEach((listener) => listener());
}

export function discardWebViewWarmup(id: string) {
	if (warmup?.id !== id) {
		return;
	}

	warmup = null;
	listeners.forEach((listener) => listener());
}
