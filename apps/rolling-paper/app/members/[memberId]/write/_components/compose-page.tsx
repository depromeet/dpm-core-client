import { notFound } from 'next/navigation';

import { Snowfall } from '@/shared/components';

import { mockMembers } from '../../../_data/mock-members';
import { ComposeForm } from './compose-form';

interface ComposePageProps {
	memberId: string;
	from?: 'me' | 'invite';
}

export function ComposePage({ memberId, from }: ComposePageProps) {
	const member = mockMembers.find(({ id }) => String(id) === memberId);

	if (!member) {
		notFound();
	}

	return (
		<>
			<Snowfall />
			<ComposeForm member={member} from={from} />
		</>
	);
}
