import Image from 'next/image';
import type { ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';

import type { LetterPaper } from '@/shared/rolling-paper';
import { cn } from '@/shared/utils';

interface ComposeLetterProps {
	recipient: string;
	sender: string;
	paper: LetterPaper;
	children: ReactNode;
	className?: string;
}

export function ComposeLetter({
	recipient,
	sender,
	paper,
	children,
	className,
}: ComposeLetterProps) {
	return (
		<div
			className={cn(
				'relative isolate flex aspect-square w-full max-w-75.75 flex-col gap-3 overflow-hidden rounded-[20px] px-5 py-8',
				className,
			)}
			data-letter-card
		>
			<Image
				src={`/letter-assets/${paper}-letter.webp`}
				alt=""
				fill
				sizes="(max-width: 375px) 96vw, 360px"
				className="-z-1 scale-[1.18812] object-cover"
				priority
			/>
			<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter">
				To. {recipient}님
			</Txt>
			{children}
			<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter self-end">
				From. {sender}
			</Txt>
		</div>
	);
}
