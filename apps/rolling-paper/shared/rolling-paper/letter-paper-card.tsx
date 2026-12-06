import Image from 'next/image';
import type { ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { cn } from '../utils';
import { letterImages } from './letter-images';
import type { LetterPaper } from './sent-letters';

interface LetterPaperCardProps {
	recipient: string;
	sender: string;
	paper: LetterPaper;
	children: ReactNode;
	className?: string;
	priority?: boolean;
}

export function LetterPaperCard({
	recipient,
	sender,
	paper,
	children,
	className,
	priority = true,
}: LetterPaperCardProps) {
	return (
		<div
			className={cn(
				'relative isolate flex aspect-square w-full flex-col gap-3 overflow-hidden rounded-[1.25rem] px-5 py-8',
				className,
			)}
			data-letter-card
		>
			<Image
				src={letterImages[paper]}
				alt=""
				fill
				sizes="calc((min(100vw, 32rem) - 4.5rem) * 1.18812)"
				className="-z-1 scale-[1.18812] object-cover"
				priority={priority}
			/>
			<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter">
				To. {recipient}님
			</Txt>
			{children}
			<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter self-end text-right">
				From. {sender}
			</Txt>
		</div>
	);
}
