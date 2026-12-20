import { createInvitationImage } from '@/shared/invitation/server';

import { getGiftPreview } from '../_utils';

interface RouteContext {
	params: Promise<{ token: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
	const { token } = await params;
	const gift = await getGiftPreview(token);
	if (!gift) {
		return new Response(null, { status: 404 });
	}
	return createInvitationImage(gift.senderName, 'gift');
}
