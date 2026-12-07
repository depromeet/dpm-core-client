import { redirect } from 'next/navigation';

import { Snowfall } from '@/shared/components';
import type { MemberRouteFrom } from '@/shared/rolling-paper';

import { mockMembers } from '../../../_data/mock-members';
import { ComposeForm } from './compose-form';
import { MemberComposeForm } from './member-compose-form';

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
				<ComposeForm member={mockMember} from={from} />
			) : (
				<MemberComposeForm memberId={memberId} />
			)}
		</>
	);
}
