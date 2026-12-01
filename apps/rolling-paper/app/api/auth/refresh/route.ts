import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { api } from '@/shared/api';

const REFRESH_COOKIE = '__Host-rp-refresh';
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' };

const reissueResponseSchema = z.object({
	data: z.object({
		token: z.string().min(1),
		refreshToken: z.string().min(1),
		refreshTokenExpirationTime: z.int().positive(),
	}),
});

export async function POST(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers: NO_STORE_HEADERS });
	}

	const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
	if (!refreshToken) {
		return new NextResponse(null, { status: 401, headers: NO_STORE_HEADERS });
	}

	try {
		const upstream = await api.get('v1/reissue', {
			headers: { Authorization: `Bearer ${refreshToken}` },
			cache: 'no-store',
			redirect: 'error',
			throwHttpErrors: false,
		});

		if (upstream.status === 401 || upstream.status === 403 || upstream.status === 404) {
			return new NextResponse(null, { status: 401, headers: NO_STORE_HEADERS });
		}
		if (!upstream.ok) {
			return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
		}

		const parsed = reissueResponseSchema.safeParse(await upstream.json());
		if (!parsed.success) {
			return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
		}

		const { data } = parsed.data;
		const response = NextResponse.json({ accessToken: data.token }, { headers: NO_STORE_HEADERS });
		response.cookies.set(REFRESH_COOKIE, data.refreshToken, {
			httpOnly: true,
			secure: true,
			sameSite: 'lax',
			path: '/',
			maxAge: data.refreshTokenExpirationTime,
		});
		return response;
	} catch {
		return new NextResponse(null, { status: 502, headers: NO_STORE_HEADERS });
	}
}
