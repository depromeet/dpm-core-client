export const accessCookieName = '__Host-rp-access';
export const refreshCookieName = '__Host-rp-refresh';

export const sessionCookieOptions = {
	httpOnly: true,
	secure: true,
	sameSite: 'lax',
	path: '/',
} as const;
