'use client';

import { useSearchParams } from 'next/navigation';
import { Txt } from '@depromeet/dpm-system';

import { Check } from '@/shared/components/icons';
import { useSentLetters } from '@/shared/rolling-paper';

import type { TiltedLetterPreview } from '../_data/mock-letters';
import { RecipientLetterCard } from './recipient-letter-card';

const sentDateFormat = new Intl.DateTimeFormat('en-US', {
	month: '2-digit',
	day: '2-digit',
	timeZone: 'Asia/Seoul',
});

function updateLetterFilter(checked: boolean) {
	const url = new URL(window.location.href);

	if (checked) {
		url.searchParams.set('filter', 'mine');
	} else {
		url.searchParams.delete('filter');
	}

	window.history.replaceState(null, '', url);
}

interface RecipientLetterListProps {
	name: string;
	memberId: string;
	letters: TiltedLetterPreview[];
}

export function RecipientLetterList({ name, memberId, letters }: RecipientLetterListProps) {
	const sentLetters = useSentLetters();
	const searchParams = useSearchParams();
	const showOnlyMine = searchParams.get('filter') === 'mine';
	const sentPreviews = sentLetters
		.filter(({ recipientId }) => recipientId === memberId)
		.map(({ id, paper, isSecret, message, sentAt }): TiltedLetterPreview => {
			const preview = {
				id,
				paper,
				writtenByMe: true,
				angle: (Number.parseInt(id.slice(0, 4), 16) % 7) - 3,
			};

			if (isSecret) {
				return { ...preview, isSecret: true };
			}

			return {
				...preview,
				isSecret: false,
				sender: '홍길동',
				message,
				date: sentDateFormat.format(new Date(sentAt)).replace('/', '.'),
			};
		});
	const allLetters = [...sentPreviews, ...letters];
	const visibleLetters = showOnlyMine
		? allLetters.filter((letter) => letter.writtenByMe)
		: allLetters;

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
						onChange={(event) => updateLetterFilter(event.currentTarget.checked)}
					/>
					<span className="bg-rp-navy text-rp-sora-muted peer-checked:bg-rp-sora peer-checked:text-rp-navy peer-focus-visible:outline-rp-sora grid size-4.5 place-items-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 forced-colors:hidden">
						<Check />
					</span>
				</label>
			</div>
			<ul className="mt-5 grid grid-cols-2 gap-3">
				{visibleLetters.map((letter) => (
					<RecipientLetterCard key={letter.id} letter={letter} />
				))}
			</ul>
		</section>
	);
}
