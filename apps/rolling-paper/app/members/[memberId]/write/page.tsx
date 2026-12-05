import { AppLayout } from '@/shared/layout';

import { ComposePage } from './_components';

interface PageProps {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ from?: string }>;
}

export default async function Page({ params, searchParams }: PageProps) {
	const [{ memberId }, { from }] = await Promise.all([params, searchParams]);

	return (
		<AppLayout
			className="rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]"
			safeAreaEdges={['right', 'left']}
			data-rp-night-page
		>
			<ComposePage memberId={memberId} isReply={from === 'me'} />
		</AppLayout>
	);
}
