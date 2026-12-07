import { Snowfall } from '@/shared/components';
import { AppLayout } from '@/shared/layout';
import { RecipientComposeForm } from '@/shared/rolling-paper/compose';

interface PageProps {
	params: Promise<{ slug: string }>;
}

export default async function Page({ params }: PageProps) {
	const { slug } = await params;

	return (
		<AppLayout
			className="rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]"
			data-rp-night-page
			data-rp-compose-page
		>
			<Snowfall />
			<RecipientComposeForm target={{ slug }} />
		</AppLayout>
	);
}
