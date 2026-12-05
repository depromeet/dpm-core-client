import { notFound } from 'next/navigation';

import { Snowfall } from '@/shared/components';

import { mockMembers } from '../../_data/mock-members';
import { RecipientLetters } from './recipient-letters';
import { RecipientFooter, RecipientHeader } from './recipient-navigation';
import { RecipientProfile } from './recipient-profile';

interface RecipientPageProps {
	memberId: string;
	isReply: boolean;
}

export function RecipientPage({ memberId, isReply }: RecipientPageProps) {
	const member = mockMembers.find(({ id }) => String(id) === memberId);

	if (!member) {
		notFound();
	}

	return (
		<>
			<div className="pointer-events-none absolute inset-0 -z-1">
				<Snowfall />
			</div>
			<RecipientHeader name={member.name} isReply={isReply} />
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
				<div className="flex shrink-0 flex-col gap-6 px-4 pt-3">
					<RecipientProfile member={member} />
					<RecipientLetters name={member.name} memberId={memberId} />
				</div>
				<RecipientFooter name={member.name} memberId={memberId} isReply={isReply} />
			</div>
		</>
	);
}
