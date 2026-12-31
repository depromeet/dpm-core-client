import { type NextRequest, NextResponse } from 'next/server';
import { parseAppHeaders } from '@dpm-core/webview';

interface AppHeaders {
	isApp: string;
	version: string;
	platform: string;
	safeAreaInsets: string;
}

function getAppHeaders(request: NextRequest): AppHeaders | null {
	const appHeaders = parseAppHeaders(request.headers.get('user-agent') ?? '');
	if (appHeaders) return appHeaders;

	if (request.cookies.get('dpm_isApp')?.value === 'true') {
		return {
			isApp: 'true',
			version: request.cookies.get('dpm_appVersion')?.value ?? '',
			platform: request.cookies.get('dpm_platform')?.value ?? '',
			safeAreaInsets: request.cookies.get('dpm_safeAreaInsets')?.value ?? '0,0,0,0',
		};
	}

	return null;
}

function setAppHeaders(headers: Headers, app: AppHeaders) {
	headers.set('x-app-is-app', app.isApp);
	headers.set('x-app-version', app.version);
	headers.set('x-app-platform', app.platform);
	headers.set('x-app-safe-area-insets', app.safeAreaInsets);
}

export function middleware(request: NextRequest) {
	const requestHeaders = new Headers(request.headers);

	requestHeaders.set('x-pathname', request.nextUrl.pathname);

	const appHeaders = getAppHeaders(request);
	if (appHeaders) {
		setAppHeaders(requestHeaders, appHeaders);
	}

	return NextResponse.next({
		request: { headers: requestHeaders },
	});
}
