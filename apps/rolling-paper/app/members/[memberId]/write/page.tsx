import { AppLayout } from '@/shared/layout';

import { ComposePage } from './_components';

interface WritePageProps {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ from?: string }>;
}

export default async function WritePage({ params, searchParams }: WritePageProps) {
	const [{ memberId }, { from }] = await Promise.all([params, searchParams]);

	return (
		<AppLayout
			className="bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip bg-(image:--background-image-rp-night)"
			safeAreaEdges={['right', 'left']}
			data-rp-night-page
		>
			<ComposePage memberId={memberId} isReply={from === 'me'} />
		</AppLayout>
	);
}
