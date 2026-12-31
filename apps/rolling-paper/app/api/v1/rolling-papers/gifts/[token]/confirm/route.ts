import type { NextRequest } from 'next/server';

import { type GiftRouteContext, requestGift } from '../_utils';

export async function PATCH(request: NextRequest, context: GiftRouteContext) {
	return requestGift(request, context, 'confirm');
}
