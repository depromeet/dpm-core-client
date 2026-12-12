import type { ReactNode } from 'react';

import { NotificationResponseBridge } from '@/components/notification-response-bridge';

interface ProvidersProps {
	children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
	return (
		<>
			<NotificationResponseBridge />
			{children}
		</>
	);
}
