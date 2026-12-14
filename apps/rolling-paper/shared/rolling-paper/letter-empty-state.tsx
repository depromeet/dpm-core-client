import Image from 'next/image';
import type { ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';

import emptyMailbox from '@/public/empty-mailbox.webp';

interface LetterEmptyStateProps {
	children: ReactNode;
	action?: ReactNode;
}

export function LetterEmptyState({ children, action }: LetterEmptyStateProps) {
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
			<Txt variant="body2">{children}</Txt>
			{action}
		</div>
	);
}
