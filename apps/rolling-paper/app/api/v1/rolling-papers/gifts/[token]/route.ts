import type { NextRequest } from 'next/server';

import { type GiftRouteContext, requestGift } from './_utils';

export async function GET(request: NextRequest, context: GiftRouteContext) {
	return requestGift(request, context, 'preview');
}
