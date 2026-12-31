import { type NextRequest, NextResponse } from 'next/server';

import { accessCookieName, api, toApiError } from '@/shared/api';

const headers = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (!accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	const body: unknown = await request.json().catch(() => null);
	if (body === null) {
		return new NextResponse(null, { status: 400, headers });
	}

	try {
		const response = await api.post('v1/rolling-papers/gifts', {
			json: body,
			context: { accessToken },
			cache: 'no-store',
			redirect: 'error',
		});
		return NextResponse.json(await response.json(), { status: response.status, headers });
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}
