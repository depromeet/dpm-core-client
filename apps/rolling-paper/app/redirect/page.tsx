import { redirect } from 'next/navigation';

import { AppLayout } from '@/shared/layout';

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
		<AppLayout className="rp-wide-background bg-rp-night-950 relative isolate [--rp-wide-background-image:var(--background-image-rp-kv)]">
			<KakaoLoginCallback isAuthenticated={authenticated === 'true'} />
		</AppLayout>
	);
}
