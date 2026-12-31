import { type NextRequest, NextResponse } from 'next/server';

import { accessCookieName, api, toApiError } from '@/shared/api';

const headers = { 'Cache-Control': 'no-store' };

interface RouteContext {
	params: Promise<{ giftId: string }>;
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const { giftId } = await params;
	if (!/^[1-9]\d*$/.test(giftId)) {
		return new NextResponse(null, { status: 400, headers });
	}

	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (!accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	try {
		const response = await api.delete(`v1/rolling-papers/me/sent/pending/${giftId}`, {
			context: { accessToken },
			cache: 'no-store',
			redirect: 'error',
		});
		return new NextResponse(null, { status: response.status, headers });
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}
