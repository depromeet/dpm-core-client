import { Snowfall } from '@/shared/components';
import { AppLayout, AppLayoutContent } from '@/shared/layout';
import { RecipientComposeForm } from '@/shared/rolling-paper/compose';

interface PageProps {
	params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;

	return (
		<AppLayout className="bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip bg-(image:--background-image-rp-night)">
			<Snowfall />
			<AppLayoutContent>
				<RecipientComposeForm target={{ slug }} />
			</AppLayoutContent>
		</AppLayout>
	);
}
