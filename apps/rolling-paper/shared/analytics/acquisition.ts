const acquisitionByChannel = {
	app: { source: 'depromeet_app', medium: 'app' },
	copyLink: { source: 'copy_link', medium: 'share' },
	webShare: { source: 'web_share', medium: 'share' },
} as const;

const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign'] as const;

export function withRollingPaperAcquisition(url: URL, channel: keyof typeof acquisitionByChannel) {
	if (campaignKeys.some((key) => url.searchParams.has(key))) {
		return url;
	}

	const taggedUrl = new URL(url);
	const { source, medium } = acquisitionByChannel[channel];
	taggedUrl.searchParams.set('utm_source', source);
	taggedUrl.searchParams.set('utm_medium', medium);
	return taggedUrl;
}

export function copyRollingPaperAcquisition(from: URLSearchParams, to: URLSearchParams) {
	for (const key of campaignKeys) {
		const value = from.get(key);
		if (value !== null) {
			to.set(key, value);
		}
	}
}
