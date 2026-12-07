import { redirect } from 'next/navigation';

import { Snowfall } from '@/shared/components';
import type { MemberRouteFrom } from '@/shared/rolling-paper';

import { mockMembers } from '../../../_data/mock-members';
import { ComposeForm } from './compose-form';

interface ComposePageProps {
	memberId: number;
	from?: MemberRouteFrom;
}

export function ComposePage({ memberId, from }: ComposePageProps) {
	const member = mockMembers.find(({ id }) => id === memberId);

	if (!member) {
		redirect('/');
	}

	return (
		<>
			<Snowfall />
			<ComposeForm member={member} from={from} />
		</>
	);
}
