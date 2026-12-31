export function getRequestOrigin(requestHeaders: Pick<Headers, 'get'>) {
	const forwardedHost = requestHeaders.get('x-forwarded-host')?.split(',')[0]?.trim();
	const forwardedProtocol = requestHeaders.get('x-forwarded-proto')?.split(',')[0]?.trim();
	const protocol = forwardedProtocol === 'http' ? 'http' : 'https';

	for (const host of [forwardedHost, requestHeaders.get('host')]) {
		if (!host || /[\s/\\@?#]/.test(host)) {
			continue;
		}

		const origin = `${protocol}://${host}`;

		if (URL.canParse(origin)) {
			return new URL(origin);
		}
	}
}
