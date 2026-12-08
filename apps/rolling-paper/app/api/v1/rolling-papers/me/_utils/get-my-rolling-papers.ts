import { type NextRequest, NextResponse } from 'next/server';

import { api, toApiError } from '@/shared/api';
import { accessCookieName } from '@/shared/api/session-cookie';

const headers = { 'Cache-Control': 'no-store' };

export async function getMyRollingPapers(request: NextRequest, mailbox: 'received' | 'sent') {
	const accessToken = request.cookies.get(accessCookieName)?.value;
	if (!accessToken) {
		return new NextResponse(null, { status: 401, headers });
	}

	try {
		const response = await api
			.get(`v1/rolling-papers/me/${mailbox}`, {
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
