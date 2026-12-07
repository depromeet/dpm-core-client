import { type NextRequest, NextResponse } from 'next/server';

import { api } from '@/shared/api';
import {
	accessCookieName,
	refreshCookieName,
	reissueResponseSchema,
	sessionCookieOptions,
	setSessionCookies,
} from '@/shared/api/session-cookie';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers: NO_STORE_HEADERS });
	}

	const refreshToken = request.cookies.get(refreshCookieName)?.value;
	if (!refreshToken) {
		return expiredSessionResponse();
	}

	try {
		const upstream = await api.get('v1/reissue', {
			headers: { Authorization: `Bearer ${refreshToken}` },
			cache: 'no-store',
			redirect: 'error',
			throwHttpErrors: false,
		});

		if (upstream.status === 401 || upstream.status === 403 || upstream.status === 404) {
			return expiredSessionResponse();
		}
		if (!upstream.ok) {
			return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
		}

		const parsed = reissueResponseSchema.safeParse(await upstream.json());
		if (!parsed.success) {
			return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
		}

		const response = new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
		setSessionCookies(response, parsed.data.data);
		return response;
	} catch {
		return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
	}
}

function expiredSessionResponse() {
	const response = new NextResponse(null, { status: 401, headers: NO_STORE_HEADERS });
	const expiredCookieOptions = { ...sessionCookieOptions, maxAge: 0 };
	response.cookies.set(accessCookieName, '', expiredCookieOptions);
	response.cookies.set(refreshCookieName, '', expiredCookieOptions);
	return response;
}
