import { type NextRequest, NextResponse } from 'next/server';

import { api } from '@/shared/api';
import { reissueResponseSchema, setSessionCookies } from '@/shared/api/session-cookie';

const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers: NO_STORE_HEADERS });
	}

	const parsed = reissueResponseSchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
	}

	const { data: session } = parsed.data;

	try {
		const upstream = await api.get('v1/rolling-papers/me', {
			context: { accessToken: session.token },
			redirect: 'error',
			throwHttpErrors: false,
		});

		const isUnauthorized = upstream.status === 401 || upstream.status === 403;
		if (isUnauthorized) {
			return new NextResponse(null, { status: 401, headers: NO_STORE_HEADERS });
		}
		if (!upstream.ok) {
			return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
		}

		const response = new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
		setSessionCookies(response, session);
		return response;
	} catch {
		return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
	}
}
