import { type NextRequest, NextResponse } from 'next/server';

import { api, toApiError } from '@/shared/api';
import { clearSessionCookies, refreshCookieName } from '@/shared/api/session-cookie';

const headers = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const refreshToken = request.cookies.get(refreshCookieName)?.value;

	try {
		if (refreshToken) {
			await api.post('logout', {
				context: { accessToken: refreshToken },
				cache: 'no-store',
				redirect: 'error',
			});
		}

		const response = new NextResponse(null, { status: 204, headers });
		clearSessionCookies(response);
		return response;
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: 502, headers });
	}
}
