import { Snowfall } from '@/shared/components';
import { RecipientComposeForm } from '@/shared/rolling-paper/compose';

interface ComposePageProps {
	memberId: number;
}

export function ComposePage({ memberId }: ComposePageProps) {
	return (
		<>
			<Snowfall />
			<RecipientComposeForm target={{ memberId }} />
		</>
	);
}
