import { type NextRequest, NextResponse } from 'next/server';

import { api, toApiError } from '@/shared/api';
import { accessCookieName, clearSessionCookies } from '@/shared/api/session-cookie';

const headers = { 'Cache-Control': 'no-store' };

export async function GET(request: NextRequest) {
	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (!accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	try {
		const response = await api
			.get('v1/rolling-papers/me', {
				context: { accessToken },
				cache: 'no-store',
				redirect: 'error',
			})
			.json();
		return NextResponse.json(response, { headers });
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}

export async function DELETE(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (!accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	try {
		await api.delete('v1/rolling-papers/me', {
			context: { accessToken },
			cache: 'no-store',
			redirect: 'error',
		});

		const response = new NextResponse(null, { status: 204, headers });
		clearSessionCookies(response);
		return response;
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}
