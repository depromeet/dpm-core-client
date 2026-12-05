import type { NextRequest } from 'next/server';

import { getInvitationName } from '@/shared/invitation';

import { createInvitationImage } from './invitation-image';

export function GET(request: NextRequest) {
	const name = getInvitationName(request.nextUrl.searchParams.get('name'));

	return createInvitationImage(name);
}
