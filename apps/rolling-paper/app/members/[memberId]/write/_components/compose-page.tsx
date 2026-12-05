import { notFound } from 'next/navigation';

import { Snowfall } from '@/shared/components';

import { mockMembers } from '../../../_data/mock-members';
import { ComposeForm } from './compose-form';

interface ComposePageProps {
	memberId: string;
	isReply: boolean;
}

export function ComposePage({ memberId, isReply }: ComposePageProps) {
	const member = mockMembers.find(({ id }) => String(id) === memberId);

	if (!member) {
		notFound();
	}

	return (
		<>
			<Snowfall />
			<ComposeForm member={member} isReply={isReply} />
		</>
	);
}
