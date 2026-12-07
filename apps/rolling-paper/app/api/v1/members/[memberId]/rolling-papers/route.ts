import { type NextRequest, NextResponse } from 'next/server';

import { api, toApiError } from '@/shared/api';
import { accessCookieName } from '@/shared/api/session-cookie';

const headers = { 'Cache-Control': 'no-store' };

interface RouteContext {
	params: Promise<{ memberId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
	const { memberId } = await params;
	if (!/^\d+$/.test(memberId)) {
		return new NextResponse(null, { status: 400, headers });
	}

	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (!accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	try {
		const response = await api
			.get(`v1/members/${memberId}/rolling-papers`, {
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

export async function POST(request: NextRequest, { params }: RouteContext) {
	if (request.headers.get('origin') !== request.nextUrl.origin) {
		return new NextResponse(null, { status: 403, headers });
	}

	const { memberId } = await params;
	if (!/^\d+$/.test(memberId)) {
		return new NextResponse(null, { status: 400, headers });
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
		const response = await api.post(`v1/members/${memberId}/rolling-papers`, {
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
