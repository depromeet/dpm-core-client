import { Snowfall } from '@/shared/components';

import { Inbox } from './inbox';

interface MyRollingPaperPageProps {
	receivedLetterId?: number;
}

export function MyRollingPaperPage({ receivedLetterId }: MyRollingPaperPageProps) {
	return (
		<>
			<Snowfall />
			<Inbox receivedLetterId={receivedLetterId} />
		</>
	);
}
