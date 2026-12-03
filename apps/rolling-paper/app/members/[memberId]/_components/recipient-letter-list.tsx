'use client';

import { useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import type { TiltedLetterPreview } from '../_data/mock-letters';
import { RecipientLetterCard } from './recipient-letter-card';

interface RecipientLetterListProps {
	name: string;
	letters: TiltedLetterPreview[];
}

export function RecipientLetterList({ name, letters }: RecipientLetterListProps) {
	const [showOnlyMine, setShowOnlyMine] = useState(false);
	const visibleLetters = showOnlyMine ? letters.filter((letter) => letter.writtenByMe) : letters;

	return (
		<section>
			<div className="flex min-h-6 items-center justify-between gap-2">
				<Txt as="h2" variant="body1" weight="semibold">
					{name}님이 받은 롤페{' '}
					<span className="text-rp-label-night-accent">{visibleLetters.length}</span>
				</Txt>
				<label className="relative -my-2.5 inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1">
					<Txt as="span" variant="body2" weight="medium">
						내가 쓴 것만
					</Txt>
					<input
						type="checkbox"
						className="peer sr-only forced-colors:not-sr-only"
						checked={showOnlyMine}
						onChange={(event) => setShowOnlyMine(event.currentTarget.checked)}
					/>
					<span className="bg-rp-navy text-rp-sora-muted peer-checked:bg-rp-sora peer-checked:text-rp-navy peer-focus-visible:outline-rp-sora grid size-4.5 place-items-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 forced-colors:hidden">
						<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
							<path
								d="M2.5 6L5 8.5L9.5 3.5"
								stroke="currentColor"
								strokeWidth="1.75"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
						</svg>
					</span>
				</label>
			</div>
			<ul className="mt-5 grid grid-cols-[repeat(2,minmax(0,164px))] gap-3">
				{visibleLetters.map((letter) => (
					<RecipientLetterCard key={letter.id} letter={letter} />
				))}
			</ul>
		</section>
	);
}
