import { QueryClient } from '@tanstack/react-query';

let queryClient: QueryClient | undefined;

function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: {
				throwOnError: true,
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
