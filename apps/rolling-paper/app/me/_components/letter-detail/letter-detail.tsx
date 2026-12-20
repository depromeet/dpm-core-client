import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { toast, Txt } from '@depromeet/dpm-system';

import { Button } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants';
import { isGiftToken, useLetterShare } from '@/shared/invitation';
import { useClarity } from '@/shared/providers';
import { LetterDetail, MemberRouteFrom } from '@/shared/rolling-paper';

import type { InboxLetter } from '../../_utils';
import { HidePendingDialog } from './hide-pending-dialog';
import { ReportSheet } from './report-sheet';

const inboxAction = CLARITY_ACTION_ID.RP_INBOX;

export interface LetterSelection {
	letter: InboxLetter;
	isReceived: boolean;
	trigger?: HTMLButtonElement;
}

interface InboxLetterDetailProps {
	selection: LetterSelection;
	memberName?: string;
	canViewMemberProfiles: boolean;
	onCloseComplete: () => void;
}

function ReshareGiftButton({ token, senderName }: { token: string; senderName: string }) {
	const { share, isSharing, isAppSessionReady } = useLetterShare();

	return (
		<Button
			type="button"
			variant="gradient"
			className="pointer-events-auto w-full"
			disabled={isSharing || !isAppSessionReady}
			onClick={() => share({ token, senderName })}
		>
			링크 다시 공유하기
		</Button>
	);
}

export function InboxLetterDetail({
	selection,
	memberName = '나',
	canViewMemberProfiles,
	onCloseComplete,
}: InboxLetterDetailProps) {
	const [open, setOpen] = useState(true);

	const handleReport = () => {
		setOpen(false);
		toast.success('신고가 완료됐어요', {
			position: 'bottom-center',
			style: { marginBottom: '7rem' },
		});
	};

	const { track } = useClarity();
	const lastOpenedReceivedLetterId = useRef<number | null>(null);
	const { letter, isReceived } = selection;
	const { authorMemberId, counterpartName, message, paper, sentAt, isSecret } = letter;
	const sender = isReceived ? counterpartName : memberName;
	const recipient = isReceived ? memberName : counterpartName;
	const openedReceivedLetterId = isReceived ? letter.id : null;
	const authorHref =
		isReceived && canViewMemberProfiles && authorMemberId !== null
			? `/members/${authorMemberId}?from=${MemberRouteFrom.Me}`
			: null;

	useEffect(() => {
		if (lastOpenedReceivedLetterId.current === openedReceivedLetterId) {
			return;
		}
		lastOpenedReceivedLetterId.current = openedReceivedLetterId;
		if (openedReceivedLetterId !== null) {
			track(inboxAction.HIGHLIGHT_OPEN);
		}
	}, [openedReceivedLetterId, track]);

	return (
		<LetterDetail
			title="내 롤링페이퍼"
			dialogTitle="롤링페이퍼 상세"
			articleClassName="pt-[max(0rem,calc(0.5rem-var(--spacing-safe-area-top)))] pb-[max(3.5rem,calc(3rem+var(--spacing-safe-area-top)))]"
			trigger={selection.trigger}
			open={open}
			onOpenChange={setOpen}
			onCloseComplete={onCloseComplete}
			content={message}
			createdAt={sentAt}
			isPrivate={isSecret}
			paper={paper}
			recipient={recipient}
			sender={
				authorHref ? (
					<Link
						href={authorHref}
						className="hover:underline focus-visible:underline"
						onClick={() => track(inboxAction.AUTHOR_CLICK)}
					>
						{sender}
					</Link>
				) : (
					sender
				)
			}
		>
			{letter.isPending ? (
				<div className="flex w-full flex-col items-center gap-5 text-center text-white motion-safe:transition-opacity motion-safe:duration-60 motion-safe:group-data-[state=closed]:opacity-0">
					<div className="flex flex-col gap-0.5">
						<Txt variant="title2" weight="bold">
							친구를 기다리고 있어요
						</Txt>
						<Txt variant="body2">친구가 링크로 들어오면 바로 도착해요.</Txt>
					</div>
					<div className="flex w-full flex-col items-center gap-4">
						{letter.giftToken && isGiftToken(letter.giftToken) ? (
							<ReshareGiftButton token={letter.giftToken} senderName={memberName} />
						) : null}
						<HidePendingDialog giftId={letter.id} onHide={() => setOpen(false)} />
					</div>
				</div>
			) : null}
			{isReceived ? (
				<div className="flex w-full flex-col items-center gap-4 motion-safe:transition-opacity motion-safe:duration-60 motion-safe:group-data-[state=closed]:opacity-0">
					{letter.canReply ? (
						<Button asChild variant="gradient">
							<Link
								href={`/me/reply/${letter.id}`}
								className="pointer-events-auto w-full"
								onClick={() => track(inboxAction.REPLY_CLICK)}
							>
								{sender}님에게 {letter.isFirstGiftReply ? '답장하기' : '이어서 답장하기'}
							</Link>
						</Button>
					) : null}
					<ReportSheet rollingPaperId={letter.id} onReport={handleReport} />
				</div>
			) : null}
		</LetterDetail>
	);
}
