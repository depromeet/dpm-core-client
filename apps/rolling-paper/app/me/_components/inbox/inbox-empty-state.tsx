import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import emptyMailbox from '@/public/empty-mailbox.webp';
import { Button } from '@/shared/components/ui';
import { InvitationShareTrigger } from '@/shared/invitation';

interface InboxEmptyStateProps {
	isReceived: boolean;
	memberName?: string;
}

export function InboxEmptyState({ isReceived, memberName }: InboxEmptyStateProps) {
	const shouldShowInviteButton = isReceived && memberName !== undefined;

	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-5 px-4 py-6 text-center">
			<Image
				src={emptyMailbox}
				alt=""
				width={194}
				height={194}
				loading="eager"
				className="shrink-0"
			/>
			<Txt variant="body2">
				{isReceived ? '아직 받은 롤링페이퍼가 없어요' : '아직 보낸 롤링페이퍼가 없어요'}
				<br />
				{isReceived
					? '초대장을 보내면 친구가 써줄 수 있어요'
					: '친구에게 받은 초대장에서 쓸 수 있어요'}
			</Txt>
			<div className="min-h-12 w-full max-w-54">
				{shouldShowInviteButton ? (
					<InvitationShareTrigger>
						<Button type="button" variant="gradient" className="w-full">
							초대장 보내기
						</Button>
					</InvitationShareTrigger>
				) : null}
			</div>
		</div>
	);
}
