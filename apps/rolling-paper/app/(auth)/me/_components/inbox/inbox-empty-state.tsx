import { LetterEmptyState } from '@/shared/rolling-paper/letter-empty-state';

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
		<LetterEmptyState
			action={
				<div className="min-h-12 w-full max-w-54">
					{shouldShowAction ? <InboxAction isDeeper={isDeeper} isReceived={isReceived} /> : null}
				</div>
			}
		>
			{isReceived ? '아직 받은 롤링페이퍼가 없어요' : '아직 보낸 롤링페이퍼가 없어요'}
			<br />
			{isReceived ? '초대장을 보내면 친구가 써줄 수 있어요' : sentDescription}
		</LetterEmptyState>
	);
}
