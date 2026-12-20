import Image, { getImageProps } from 'next/image';
import type { ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';
import { preload } from 'react-dom';

import { cn } from '../utils';
import { letterImages, type LetterPaper } from './letter-images';

const letterPaperSizes = 'calc((min(100vw, 32rem) - 4.5rem) * 1.18812)';

export function preloadLetterPaper(paper: LetterPaper) {
	const { props } = getImageProps({
		src: letterImages[paper],
		alt: '',
		fill: true,
		sizes: letterPaperSizes,
	});

	preload(props.src, {
		as: 'image',
		imageSrcSet: props.srcSet,
		imageSizes: props.sizes,
		fetchPriority: 'low',
	});
}

interface LetterPaperCardProps {
	recipient: ReactNode;
	sender: ReactNode;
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
				sizes={letterPaperSizes}
				className="-z-1 scale-[1.18812] object-cover"
				priority={priority}
			/>
			<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter">
				To. {typeof recipient === 'string' ? `${recipient}님` : recipient}
			</Txt>
			{children}
			<Txt variant="body1" weight="semibold" className="drop-shadow-rp-letter self-end text-right">
				From. {sender}
			</Txt>
		</div>
	);
}
