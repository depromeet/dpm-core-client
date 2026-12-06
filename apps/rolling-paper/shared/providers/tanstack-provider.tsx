'use client';

import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

let queryClient: QueryClient | undefined;

export function getQueryClient() {
	// 서버이거나 queryClient 최초 생성 시 인스턴스를 생성 후 return
	if (!queryClient || typeof window === 'undefined') {
		queryClient = new QueryClient({
			defaultOptions: {
				queries: {
					throwOnError: true,
				},
			},
		});
		return queryClient;
	}

	return queryClient;
}

interface TanstckProviderProps {
	children: ReactNode;
}

export function TanstckProvider({ children }: TanstckProviderProps) {
	const client = getQueryClient();
	return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
