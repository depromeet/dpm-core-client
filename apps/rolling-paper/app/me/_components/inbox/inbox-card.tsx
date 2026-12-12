import Image from 'next/image';
import { type MouseEventHandler, useId, useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { letterCardImages } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

import { formatLetterDate, type InboxLetter } from '../../_utils/letters';
import styles from './inbox-card.module.css';

interface InboxCardProps {
	letter: InboxLetter;
	isReceived: boolean;
	prioritizeImage: boolean;
	onClick: MouseEventHandler<HTMLButtonElement>;
}

export function InboxCard({ letter, isReceived, prioritizeImage, onClick }: InboxCardProps) {
	const [angle] = useState(() => Math.floor(Math.random() * 7) - 3);
	const newBadgeId = useId();

	const { counterpartName, message, paper, sentAt, isNew } = letter;
	const heading = isReceived ? `From. ${counterpartName}` : `To. ${counterpartName}님`;

	return (
		<button
			type="button"
			aria-label={heading}
			aria-describedby={isNew ? newBadgeId : undefined}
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
			<Txt as="span" variant="body1" weight="semibold" className="w-full truncate">
				{heading}
			</Txt>
			<Txt as="span" variant="body2" className="line-clamp-3 min-h-0 wrap-break-word">
				{message}
			</Txt>
			{isNew ? (
				<span id={newBadgeId} className="sr-only">
					읽지 않은 롤링페이퍼
				</span>
			) : null}
			<time dateTime={sentAt} className="mt-auto self-end text-xs/5 font-medium opacity-80">
				{formatLetterDate(sentAt)}
			</time>
		</button>
	);
}
