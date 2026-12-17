import { type ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

/** 스토리를 열거나 다시 실행할 때마다 새 쿼리 캐시로 시작해요. */
export const QueryClientCase = ({ children }: { children: ReactNode }) => {
	const [queryClient] = useState(
		() => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } }),
	);
	return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
};
