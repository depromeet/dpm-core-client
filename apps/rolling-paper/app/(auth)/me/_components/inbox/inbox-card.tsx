import Image from 'next/image';
import { type MouseEventHandler, useId, useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { Lock, PaperPlane } from '@/shared/components/icons';
import { letterCardImages } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import { formatLetterDate, type InboxLetter } from '../../_utils';
import styles from './inbox-card.module.css';

interface InboxCardProps {
	letter: InboxLetter;
	isReceived: boolean;
	prioritizeImage: boolean;
	onClick: MouseEventHandler<HTMLButtonElement>;
}

const pendingLabel = '친구를 기다리는 중';

export function InboxCard({ letter, isReceived, prioritizeImage, onClick }: InboxCardProps) {
	const [angle] = useState(() => Math.floor(Math.random() * 7) - 3);
	const statusId = useId();

	const { counterpartName, message, paper, sentAt, isNew, isReply, isSecret, isPending } = letter;
	const hasStatus = isNew || isReply || isSecret || isPending;
	const heading = isReceived ? `From. ${counterpartName}` : `To. ${counterpartName}님`;

	return (
		<button
			type="button"
			aria-label={heading}
			aria-describedby={hasStatus ? statusId : undefined}
			aria-haspopup="dialog"
			onClick={onClick}
			className={cn(
				'focus-visible:outline-rp-sora relative isolate -m-[0.75px] flex aspect-square w-[calc(100%+1.5px)] cursor-pointer flex-col gap-1.5 overflow-hidden rounded-[1.25rem] px-4 py-3 text-left text-shadow-[0_4px_7px_rgba(4,6,24,0.1)] focus-visible:outline-2 focus-visible:outline-offset-2 min-[22.5rem]:px-5 min-[22.5rem]:py-4.5',
				isNew && styles.unread,
			)}
			style={{ rotate: `${angle}deg` }}
		>
			<Image
				src={letterCardImages[paper]}
				alt=""
				fill
				priority={prioritizeImage}
				sizes="(max-width: 32rem) calc(50vw - 1.375rem), 14.625rem"
				className="-z-10 object-cover"
			/>
			<span className="flex w-full shrink-0 items-center gap-1.5">
				<Txt as="span" variant="body1" weight="semibold" className="min-w-0 truncate">
					{heading}
				</Txt>
				{isReply ? (
					<span className="shrink-0 rounded-full bg-black/35 px-1.5 py-0.5 text-xs/4 font-semibold">
						답장
					</span>
				) : null}
			</span>
			<Txt as="span" variant="body2" className="line-clamp-3 min-h-0 wrap-break-word">
				{message}
			</Txt>
			{hasStatus ? (
				<span id={statusId} className="sr-only">
					{[
						isNew ? '읽지 않은 롤링페이퍼' : null,
						isReply ? '답장' : null,
						isSecret ? '비밀 메시지' : null,
						isPending ? pendingLabel : null,
					]
						.filter(Boolean)
						.join(', ')}
				</span>
			) : null}
			<span className="mt-auto flex w-full shrink-0 items-center gap-1">
				{isSecret ? <Lock className="size-4 shrink-0 text-[#e8e6ef]" /> : null}
				<time dateTime={sentAt} className="ml-auto text-xs/5 font-medium opacity-80">
					{formatLetterDate(sentAt)}
				</time>
			</span>
			{isPending ? (
				<span
					aria-hidden="true"
					className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/60 text-white"
				>
					<PaperPlane className="text-[#e8e6ef]" />
					<Txt as="span" variant="body1" weight="medium">
						{pendingLabel}
					</Txt>
				</span>
			) : null}
		</button>
	);
}
