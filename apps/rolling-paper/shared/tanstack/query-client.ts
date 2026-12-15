import { QueryClient } from '@tanstack/react-query';

import { retryQuery } from '@/shared/api/query-error';
import { ms } from '@/shared/utils/ms';

import { createQueryCache } from './query-diagnostics';

let queryClient: QueryClient | undefined;

function createQueryClient() {
	return new QueryClient({
		queryCache: createQueryCache(),
		defaultOptions: {
			queries: {
				throwOnError: true,
				retry: typeof window === 'undefined' ? false : retryQuery,
				retryDelay: ms.seconds(1),
				networkMode: 'always',
				refetchOnReconnect: true,
			},
		},
	});
}

export function getQueryClient() {
	if (typeof window === 'undefined') {
		return createQueryClient();
	}

	return (queryClient ??= createQueryClient());
}
