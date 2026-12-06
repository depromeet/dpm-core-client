import ky from 'ky';

import { env } from '@/shared/config';

import { ms } from '../utils';

const baseUrl = new URL(env.NEXT_PUBLIC_API_BASE_URL);

export const api = ky.create({
	prefixUrl: baseUrl,
	timeout: ms.seconds(10),
	retry: 0,
});
