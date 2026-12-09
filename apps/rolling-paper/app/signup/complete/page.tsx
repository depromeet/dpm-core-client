import { AppLayout, AppLayoutContent } from '@/shared/layout';

import { SignupCompletePage } from './_components';

export default function Page() {
	return (
		<AppLayout className="bg-rp-night-950 text-rp-label-kv pt-safe-area-top relative isolate bg-(image:--background-image-rp-night)">
			<AppLayoutContent>
				<SignupCompletePage />
			</AppLayoutContent>
		</AppLayout>
	);
}
