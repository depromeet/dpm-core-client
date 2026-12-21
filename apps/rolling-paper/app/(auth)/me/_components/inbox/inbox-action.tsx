import Link from 'next/link';

import { Button } from '@/shared/components/ui';
import { InvitationShareTrigger } from '@/shared/invitation';

interface InboxActionProps {
	isDeeper: boolean;
	isReceived: boolean;
}

export function InboxAction({ isDeeper, isReceived }: InboxActionProps) {
	if (isDeeper && !isReceived) {
		return (
			<Button asChild variant="gradient" className="w-full">
				<Link href="/members">디퍼 찾아보기</Link>
			</Button>
		);
	}

	return (
		<InvitationShareTrigger>
			<Button type="button" variant="gradient" className="w-full">
				{isDeeper ? '외부로 초대장 공유' : '초대장 보내기'}
			</Button>
		</InvitationShareTrigger>
	);
}
