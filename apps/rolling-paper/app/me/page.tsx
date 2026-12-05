import { AppLayout } from '@/shared/layout';

import { MyRollingPaperPage } from './_components';

export default function Page() {
	return (
		<AppLayout
			className="bg-rp-night-950 text-rp-label-night relative isolate before:pointer-events-none before:fixed before:inset-0 before:-z-10 before:bg-(image:--background-image-rp-night) supports-[-webkit-touch-callout:none]:h-dvh supports-[-webkit-touch-callout:none]:overflow-clip"
			safeAreaEdges={['left', 'right', 'bottom']}
			data-rp-night-page
			data-rp-inbox-page
		>
			<MyRollingPaperPage />
		</AppLayout>
	);
}
