import { NextResponse } from 'next/server';

import { api, toApiError } from '@/shared/api';

const headers = { 'Cache-Control': 'no-store' };

export async function GET() {
	try {
		const response = await api.get('v3/rolling-papers/event', { cache: 'no-store' }).json();
		return NextResponse.json(response, { headers });
	} catch (error) {
		const apiError = await toApiError(error);
		return NextResponse.json(apiError, { status: apiError.status ?? 502, headers });
	}
}
