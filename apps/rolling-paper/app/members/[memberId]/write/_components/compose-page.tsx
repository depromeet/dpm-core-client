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
			<div className="pointer-events-none absolute inset-0 -z-1">
				<Snowfall />
			</div>
			<ComposeForm member={member} isReply={isReply} />
		</>
	);
}
