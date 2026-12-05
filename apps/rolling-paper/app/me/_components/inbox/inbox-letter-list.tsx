import type { FocusEventHandler } from 'react';

import type { InboxLetter } from '../../_data/letters';
import { InboxCard } from './inbox-card';

interface InboxLetterListProps {
	letters: InboxLetter[];
	isReceived: boolean;
	onSelectLetter: (letter: InboxLetter, isReceived: boolean, trigger: HTMLButtonElement) => void;
	onCardFocus: FocusEventHandler<HTMLButtonElement>;
}

export function InboxLetterList({
	letters,
	isReceived,
	onSelectLetter,
	onCardFocus,
}: InboxLetterListProps) {
	const prioritizedPapers = new Set(letters.slice(0, 4).map(({ paper }) => paper));

	return (
		<ul className="grid grid-cols-2 gap-3 px-4 pt-5 pb-15.5">
			{letters.map((letter) => (
				<li key={letter.id}>
					<InboxCard
						letter={letter}
						isReceived={isReceived}
						prioritizeImage={prioritizedPapers.has(letter.paper)}
						onClick={({ currentTarget }) => onSelectLetter(letter, isReceived, currentTarget)}
						onFocus={onCardFocus}
					/>
				</li>
			))}
		</ul>
	);
}
