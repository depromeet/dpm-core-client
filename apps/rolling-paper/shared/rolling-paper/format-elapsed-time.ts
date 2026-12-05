const relativeTime = new Intl.RelativeTimeFormat('ko');

export function formatElapsedTime(sentAt: string) {
	const minutes = Math.max(0, Math.floor((Date.now() - new Date(sentAt).getTime()) / 60_000));

	if (minutes === 0) {
		return '방금 전';
	}
	if (minutes < 60) {
		return relativeTime.format(-minutes, 'minute');
	}
	if (minutes < 1440) {
		return relativeTime.format(-Math.floor(minutes / 60), 'hour');
	}

	return relativeTime.format(-Math.floor(minutes / 1440), 'day');
}
