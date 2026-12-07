'use client';

import { useState } from 'react';
import { Txt } from '@depromeet/dpm-system';

import type { RollingPaperPageItem } from '@/shared/api/rolling-paper';
import { Check } from '@/shared/components/icons';

import { RecipientLetterCard } from './recipient-letter-card';

interface RecipientLetterListProps {
	name: string;
	letters: RollingPaperPageItem[];
	receivedCount: number;
	writeHref: string;
}

export function RecipientLetterList({
	name,
	letters,
	receivedCount,
	writeHref,
}: RecipientLetterListProps) {
	const [showOnlyMine, setShowOnlyMine] = useState(true);
	const visibleLetters = showOnlyMine ? letters.filter(({ writtenByMe }) => writtenByMe) : letters;

	return (
		<section>
			<div className="flex min-h-6 items-center justify-between gap-2">
				<Txt as="h2" variant="body1" weight="semibold">
					{name}님이 받은 롤페 <span className="text-rp-label-night-accent">{receivedCount}</span>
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
						<Check />
					</span>
				</label>
			</div>
			{visibleLetters.length === 0 ? (
				<Txt variant="body2" className="text-rp-label-night-assistive py-12 text-center">
					{letters.length === 0
						? '아직 받은 롤링페이퍼가 없어요'
						: '아직 내가 쓴 롤링페이퍼가 없어요'}
				</Txt>
			) : (
				<ul className="mt-5 grid grid-cols-2 gap-3">
					{visibleLetters.map((letter) => (
						<RecipientLetterCard
							key={letter.rollingPaperId}
							letter={letter}
							recipient={name}
							writeHref={writeHref}
						/>
					))}
				</ul>
			)}
		</section>
	);
}
