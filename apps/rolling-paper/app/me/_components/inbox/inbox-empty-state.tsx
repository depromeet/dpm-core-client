import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import emptyMailbox from '@/public/empty-mailbox.webp';

import { InboxAction } from './inbox-action';

interface InboxEmptyStateProps {
	isDeeper: boolean;
	isReceived: boolean;
	memberName?: string;
}

export function InboxEmptyState({ isDeeper, isReceived, memberName }: InboxEmptyStateProps) {
	const shouldShowAction = memberName !== undefined && (isReceived || isDeeper);
	const sentDescription = isDeeper
		? '메시지를 보낼 디퍼를 찾아볼까요?'
		: '친구에게 받은 초대장에서 쓸 수 있어요';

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
				{isReceived ? '초대장을 보내면 친구가 써줄 수 있어요' : sentDescription}
			</Txt>
			<div className="min-h-12 w-full max-w-54">
				{shouldShowAction ? <InboxAction isDeeper={isDeeper} isReceived={isReceived} /> : null}
			</div>
		</div>
	);
}
