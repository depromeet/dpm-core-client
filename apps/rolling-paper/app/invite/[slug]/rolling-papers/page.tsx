import { getInvitationPath, getInvitationRollingPapersPath } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { RecipientPage, recipientPageClassName } from '@/shared/rolling-paper/recipient';

interface PageProps {
	params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;
	const backHref = getInvitationPath(slug);
	const writeHref = `${getInvitationRollingPapersPath(slug)}/write`;

	return (
		<AppLayout className={recipientPageClassName}>
			<RecipientPage target={{ slug }} backHref={backHref} writeHref={writeHref} />
		</AppLayout>
	);
}
