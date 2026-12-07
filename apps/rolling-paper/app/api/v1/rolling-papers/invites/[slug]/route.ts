import { type NextRequest, NextResponse } from 'next/server';

import { api, toApiError } from '@/shared/api';
import { accessCookieName } from '@/shared/api/session-cookie';

const headers = { 'Cache-Control': 'no-store' };

interface RouteContext {
	params: Promise<{ slug: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
	const { slug } = await params;
	const accessToken = request.cookies.get(accessCookieName)?.value;

	try {
		const response = await api
			.get(`v1/rolling-papers/invites/${encodeURIComponent(slug)}`, {
				context: { accessToken },
				cache: 'no-store',
			})
			.json();
		return NextResponse.json(response, { headers });
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}
