'use client';

import type { ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';

import { getQueryClient } from './query-client';

interface TanstckProviderProps {
	children: ReactNode;
}

export function TanstckProvider({ children }: TanstckProviderProps) {
	const client = getQueryClient();

	return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
