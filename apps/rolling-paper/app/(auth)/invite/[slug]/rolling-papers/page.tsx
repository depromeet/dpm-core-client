import { getInvitationPath, getInvitationRollingPapersPath } from '@/shared/invitation';
import { AppLayout, AppLayoutContent } from '@/shared/layout';
import {
	RecipientPage,
	RecipientPageSkeleton,
	recipientPageClassName,
} from '@/shared/rolling-paper/recipient';

import { AuthContent } from '../../../_auth-member';

interface PageProps {
	params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const backHref = getInvitationPath(slug);
	const writeHref = `${getInvitationRollingPapersPath(slug)}/write`;

	return (
		<AppLayout className={recipientPageClassName}>
			<AppLayoutContent>
				<AuthContent fallback={<RecipientPageSkeleton backHref={backHref} />}>
					<RecipientPage target={{ slug }} backHref={backHref} writeHref={writeHref} />
				</AuthContent>
			</AppLayoutContent>
		</AppLayout>
	);
}
