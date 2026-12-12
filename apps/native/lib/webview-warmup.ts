import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { webviewWarmupKey, type WebViewWarmupKey } from '@dpm-core/webview';

import { getRollingPaperInboxUrl, getRollingPaperUrl } from './rolling-paper-session';

type RouteParams = Record<string, string | string[] | undefined>;

const warmupScreens = {
	[webviewWarmupKey.rollingPaper]: {
		destination: undefined,
		getUrl: getRollingPaperUrl,
	},
	[webviewWarmupKey.rollingPaperInbox]: {
		destination: 'inbox',
		getUrl() {
			const baseUrl = getRollingPaperUrl();
			return baseUrl ? getRollingPaperInboxUrl(baseUrl) : null;
		},
	},
} as const satisfies Record<
	WebViewWarmupKey,
	{
		destination: 'inbox' | undefined;
		getUrl: () => URL | null;
	}
>;

interface WebViewWarmup {
	id: string;
	key: WebViewWarmupKey;
	url: URL;
}

let nextId = 0;
let warmup: WebViewWarmup | null = null;
let claimedWarmupId: string | undefined;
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

export function usesNativeWarmupTransition(key: WebViewWarmupKey | undefined) {
	return Platform.OS === 'ios' && key === webviewWarmupKey.rollingPaper;
}

export function claimWebViewWarmupRoute(key: WebViewWarmupKey) {
	if (warmup?.key !== key) {
		return;
	}

	const { destination } = warmupScreens[key];
	claimedWarmupId = warmup.id;
	return {
		pathname: webviewWarmupKey.rollingPaper,
		params: destination ? { warmupId: warmup.id, destination } : { warmupId: warmup.id },
	};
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
	const matchesRoute =
		pathname === webviewWarmupKey.rollingPaper &&
		params.destination === screen.destination &&
		!params.rollingPaperId &&
		!params.notificationId;
	if (matchesRoute) {
		return entry.id;
	}
}

export function prepareWebViewWarmup(key: WebViewWarmupKey) {
	if (typeof key !== 'string' || !Object.hasOwn(warmupScreens, key)) {
		return;
	}

	if (warmup && (warmup.key === key || warmup.id === claimedWarmupId)) {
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
	claimedWarmupId = undefined;
	listeners.forEach((listener) => listener());
}
