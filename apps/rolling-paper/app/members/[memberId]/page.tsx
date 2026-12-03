import { AppLayout } from '@/shared/layout';

import { RecipientPage } from './_components';

interface RecipientPageProps {
	params: Promise<{ memberId: string }>;
}

export default async function Recipient({ params }: RecipientPageProps) {
	const { memberId } = await params;

	return (
		<AppLayout
			className="bg-rp-night-950 text-rp-label-night relative isolate bg-(image:--background-image-rp-night)"
			safeAreaEdges={['right', 'left']}
		>
			<RecipientPage memberId={memberId} />
		</AppLayout>
	);
}
