import type { NextRequest } from 'next/server';

import { getMyRollingPapers } from '../_utils/get-my-rolling-papers';

export async function GET(request: NextRequest) {
	return getMyRollingPapers(request, 'received');
}
