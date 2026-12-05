import Image from 'next/image';
import { type FocusEventHandler, type MouseEventHandler, useId } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { formatLetterDate, type InboxLetter } from '../../_data/letters';

interface InboxCardProps {
	letter: InboxLetter;
	isReceived: boolean;
	prioritizeImage: boolean;
	onClick: MouseEventHandler<HTMLButtonElement>;
	onFocus: FocusEventHandler<HTMLButtonElement>;
}

export function InboxCard({
	letter,
	isReceived,
	prioritizeImage,
	onClick,
	onFocus,
}: InboxCardProps) {
	const newBadgeId = useId();
	const { counterpart, message, paper, angle, sentAt, isNew } = letter;
	const heading = isReceived ? `From. ${counterpart.name}` : `To. ${counterpart.name}님`;

	return (
		<button
			type="button"
			aria-label={heading}
			aria-describedby={isNew ? newBadgeId : undefined}
			aria-haspopup="dialog"
			onClick={onClick}
			onFocus={onFocus}
			className="focus-visible:outline-rp-sora relative isolate flex aspect-square w-full cursor-pointer flex-col gap-1.5 overflow-hidden rounded-[1.25rem] px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 min-[22.5rem]:px-5 min-[22.5rem]:py-4.5"
			style={{ rotate: `${angle}deg` }}
		>
			<Image
				src={`/letter-assets/${paper}-card.webp`}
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
			<div className="mt-auto flex w-full items-center gap-1">
				{isNew ? (
					<span
						id={newBadgeId}
						className="rounded-full bg-white/20 px-1.5 py-0.5 text-[0.625rem]/3.5 font-semibold"
					>
						New
					</span>
				) : null}
				<time dateTime={sentAt} className="ml-auto text-xs/4 font-medium opacity-80">
					{formatLetterDate(sentAt)}
				</time>
			</div>
		</button>
	);
}
