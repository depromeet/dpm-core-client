import { Snowfall } from '@/shared/components';
import { RecipientComposeForm, RecipientComposeFormSkeleton } from '@/shared/rolling-paper/compose';

import { AuthContent } from '../../../../_auth-member';

interface ComposePageProps {
	memberId: number;
}

export function ComposePage({ memberId }: ComposePageProps) {
	return (
		<>
			<Snowfall />
			<AuthContent fallback={<RecipientComposeFormSkeleton />}>
				<RecipientComposeForm target={{ memberId }} />
			</AuthContent>
		</>
	);
}
