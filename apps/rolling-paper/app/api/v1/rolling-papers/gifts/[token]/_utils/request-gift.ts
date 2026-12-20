import { type NextRequest, NextResponse } from 'next/server';

import { accessCookieName, api, toApiError } from '@/shared/api';
import { isGiftToken } from '@/shared/invitation';

const headers = { 'Cache-Control': 'no-store' };

export interface GiftRouteContext {
	params: Promise<{ token: string }>;
}

export async function requestGift(
	request: NextRequest,
	{ params }: GiftRouteContext,
	action: 'preview' | 'confirm' | 'claim',
) {
	const requiresAuth = action !== 'preview';
	if (requiresAuth && request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (requiresAuth && !accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	const { token } = await params;
	if (!isGiftToken(token)) {
		return new NextResponse(null, { status: 404, headers });
	}

	const path = `v1/rolling-papers/gifts/${token}`;
	const options = {
		context: { accessToken },
		cache: 'no-store',
		redirect: 'error',
	} as const;

	try {
		switch (action) {
			case 'preview': {
				const response = await api.get(path, options);
				return NextResponse.json(await response.json(), { status: response.status, headers });
			}
			case 'confirm': {
				const response = await api.patch(`${path}/confirm`, options);
				return new NextResponse(null, { status: response.status, headers });
			}
			case 'claim': {
				const response = await api.post(`${path}/claim`, options);
				return NextResponse.json(await response.json(), { status: response.status, headers });
			}
		}
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}
