import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { api } from '@/shared/api';
import {
	accessCookieName,
	refreshCookieName,
	sessionCookieOptions,
} from '@/shared/api/session-cookie';

const sessionSchema = z.object({
	accessToken: z.string().max(4096).regex(/^\S+$/),
	refreshToken: z
		.string()
		.max(4096)
		.regex(/^[\w.-]+$/),
});
const headers = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const session = sessionSchema.safeParse(await request.json().catch(() => null));
	if (!session.success) {
		return new NextResponse(null, { status: 400, headers });
	}

	const { accessToken, refreshToken } = session.data;
	try {
		const member = await api.get('v3/members/me', {
			headers: { Authorization: `Bearer ${accessToken}` },
			cache: 'no-store',
			redirect: 'error',
			throwHttpErrors: false,
		});
		if (member.status === 401 || member.status === 403) {
			return new NextResponse(null, { status: 401, headers });
		}
		if (!member.ok) {
			return new NextResponse(null, { status: 502, headers });
		}

		const response = new NextResponse(null, { status: 204, headers });
		const hasSameSession =
			request.cookies.get(accessCookieName)?.value === accessToken &&
			request.cookies.get(refreshCookieName)?.value === refreshToken;
		response.headers.set('X-Rolling-Paper-Session', hasSameSession ? 'unchanged' : 'changed');
		response.cookies.set(accessCookieName, accessToken, sessionCookieOptions);
		response.cookies.set(refreshCookieName, refreshToken, sessionCookieOptions);
		return response;
	} catch {
		return new NextResponse(null, { status: 502, headers });
	}
}
