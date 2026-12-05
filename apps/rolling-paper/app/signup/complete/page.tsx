import { AppLayout } from '@/shared/layout';

import { SignupCompletePage } from './_components';

export default function Page() {
	return (
		<AppLayout
			data-rp-night-page
			className="rp-wide-background bg-rp-night text-rp-label-kv pt-safe-area-top relative isolate [--rp-wide-background-image:var(--background-image-rp-night)]"
		>
			<SignupCompletePage />
		</AppLayout>
	);
}
