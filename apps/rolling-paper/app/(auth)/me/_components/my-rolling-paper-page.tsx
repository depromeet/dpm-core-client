import { Snowfall } from '@/shared/components';

import { Inbox } from './inbox';

interface MyRollingPaperPageProps {
	receivedLetterId?: number;
	notificationVisit?: string;
}

export function MyRollingPaperPage({
	receivedLetterId,
	notificationVisit,
}: MyRollingPaperPageProps) {
	return (
		<>
			<Snowfall />
			<Inbox key={notificationVisit} receivedLetterId={receivedLetterId} />
		</>
	);
}
