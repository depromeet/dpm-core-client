import { redirect } from 'next/navigation';

import { AppLayout, AppLayoutContent } from '@/shared/layout';

import { KakaoLoginCallback } from './_components';

interface PageProps {
	searchParams: Promise<{ authenticated?: string | string[] }>;
}

export default async function Page({ searchParams }: PageProps) {
	const { authenticated } = await searchParams;
	const hasAuthenticationResult = authenticated === 'true' || authenticated === 'false';

	if (!hasAuthenticationResult) {
		redirect('/');
	}

	return (
		<AppLayout className="bg-rp-night-950 relative isolate bg-(image:--background-image-rp-kv)">
			<AppLayoutContent>
				<KakaoLoginCallback isAuthenticated={authenticated === 'true'} />
			</AppLayoutContent>
		</AppLayout>
	);
}
