import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import { Lock } from '@/shared/components/icons';
import { letterCardImages } from '@/shared/rolling-paper';

import type { TiltedLetterPreview } from '../_data/mock-letters';
import { RecipientLetterDetail } from './recipient-letter-detail';

const sentDateFormat = new Intl.DateTimeFormat('en-US', {
	month: '2-digit',
	day: '2-digit',
	timeZone: 'Asia/Seoul',
});

interface RecipientLetterCardProps {
	letter: TiltedLetterPreview;
	recipient: string;
	writeHref: string;
}

export function RecipientLetterCard({ letter, recipient, writeHref }: RecipientLetterCardProps) {
	return (
		<li
			className="relative isolate flex aspect-square min-w-0 overflow-hidden rounded-[20px]"
			style={{ rotate: `${letter.angle}deg` }}
		>
			<Image
				src={letterCardImages[letter.paper]}
				alt=""
				fill
				sizes="(max-width: 512px) calc(50vw - 22px), 234px"
				className="-z-10 object-cover"
			/>
			{letter.isSecret ? (
				<div className="bg-rp-letter-secret-dim shadow-rp-inset-highlight *:drop-shadow-rp-letter flex flex-1 flex-col items-center justify-center gap-1.5">
					<Lock className="text-[#e8e6ef]" />
					<Txt variant="body1" weight="medium">
						비밀 메시지
					</Txt>
				</div>
			) : (
				<div className="flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-3 min-[360px]:px-5 min-[360px]:py-4.5">
					<Txt variant="body1" weight="semibold" className="shrink-0 truncate">
						From. {letter.sender}
					</Txt>
					<Txt variant="body2" className="line-clamp-3 min-h-0 wrap-break-word">
						{letter.message}
					</Txt>
					<time
						dateTime={letter.sentAt}
						className="mt-auto shrink-0 text-right text-xs/4 font-medium opacity-80"
					>
						{sentDateFormat.format(new Date(letter.sentAt)).replace('/', '.')}
					</time>
				</div>
			)}
			{'message' in letter ? (
				<RecipientLetterDetail letter={letter} recipient={recipient} writeHref={writeHref} />
			) : null}
		</li>
	);
}
