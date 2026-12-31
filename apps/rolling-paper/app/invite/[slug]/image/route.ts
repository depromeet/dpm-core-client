import { createInvitationImage } from '@/shared/invitation/server';

import { getInvitationPreview } from '../_utils';

interface RouteContext {
	params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
	const { slug } = await params;
	const invitation = await getInvitationPreview(slug);

	if (!invitation) {
		return new Response(null, { status: 404 });
	}

	return createInvitationImage(invitation.ownerName);
}
