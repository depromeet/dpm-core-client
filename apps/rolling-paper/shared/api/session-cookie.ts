import type { NextResponse } from 'next/server';
import { z } from 'zod';

export const accessCookieName = '__Host-rp-access';
export const refreshCookieName = '__Host-rp-refresh';

export const sessionCookieOptions = {
	httpOnly: true,
	secure: true,
	sameSite: 'lax',
	path: '/',
} as const;

export const reissueResponseSchema = z.object({
	data: z.object({
		token: z.string().min(1),
		expirationTime: z.int().positive(),
		refreshToken: z.string().min(1),
		refreshTokenExpirationTime: z.int().positive(),
	}),
});

export function setSessionCookies(
	response: NextResponse,
	session: z.infer<typeof reissueResponseSchema>['data'],
) {
	response.cookies.set(accessCookieName, session.token, {
		...sessionCookieOptions,
		maxAge: session.expirationTime,
	});
	response.cookies.set(refreshCookieName, session.refreshToken, {
		...sessionCookieOptions,
		maxAge: session.refreshTokenExpirationTime,
	});
}

export function clearSessionCookies(response: NextResponse) {
	const expiredCookieOptions = { ...sessionCookieOptions, maxAge: 0 };
	response.cookies.set(accessCookieName, '', expiredCookieOptions);
	response.cookies.set(refreshCookieName, '', expiredCookieOptions);
}
