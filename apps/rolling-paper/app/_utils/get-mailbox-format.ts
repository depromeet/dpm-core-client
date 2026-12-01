import { headers } from 'next/headers';

import { getMobileOS, isSafari } from '@/shared/utils';

export async function getMailBoxFormat(): Promise<'hevc' | 'webm'> {
	const userAgent = (await headers()).get('user-agent') ?? '';
	const mobileOS = getMobileOS(userAgent);

	return mobileOS === 'ios' || isSafari(userAgent) ? 'hevc' : 'webm';
}
