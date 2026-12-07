import { redirect } from 'next/navigation';

import { Snowfall } from '@/shared/components';
import type { MemberRouteFrom } from '@/shared/rolling-paper';
import { ComposeForm, RecipientComposeForm } from '@/shared/rolling-paper/compose';

import { mockMembers } from '../../../_data/mock-members';

interface ComposePageProps {
	memberId: number;
	from?: MemberRouteFrom;
}

export function ComposePage({ memberId, from }: ComposePageProps) {
	const isMemberWrite = from === undefined;
	const mockMember = isMemberWrite ? undefined : mockMembers.find(({ id }) => id === memberId);
	const isMissingMockMember = !isMemberWrite && !mockMember;

	if (isMissingMockMember) {
		redirect('/');
	}

	return (
		<>
			<Snowfall />
			{mockMember ? (
				<ComposeForm target={{ memberId }} recipientName={mockMember.name} isReply />
			) : (
				<RecipientComposeForm target={{ memberId }} />
			)}
		</>
	);
}
