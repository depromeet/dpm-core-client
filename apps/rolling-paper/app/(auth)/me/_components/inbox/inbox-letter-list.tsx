import { memo } from 'react';

import type { ReceivedRollingPaper } from '@/shared/api/rolling-paper';

import { type InboxLetter, type SentLetter, toInboxLetter } from '../../_utils';
import { InboxCard } from './inbox-card';
import { InboxEmptyState } from './inbox-empty-state';

interface InboxLetterListProps {
	letters: ReceivedRollingPaper[] | SentLetter[];
	isDeeper: boolean;
	isReceived: boolean;
	memberName?: string;
	onSelectLetter: (letter: InboxLetter, isReceived: boolean, trigger: HTMLButtonElement) => void;
}

export const InboxLetterList = memo(function InboxLetterList({
	isDeeper,
	letters,
	isReceived,
	memberName,
	onSelectLetter,
}: InboxLetterListProps) {
	if (letters.length === 0) {
		return <InboxEmptyState isDeeper={isDeeper} isReceived={isReceived} memberName={memberName} />;
	}

	return (
		<ul className="grid grid-cols-2 gap-3 py-5 pr-4.75 pl-4">
			{letters.map((item, index) => {
				const letter = toInboxLetter(item);
				return (
					<li key={letter.isPending ? `gift-${letter.id}` : letter.id}>
						<InboxCard
							letter={letter}
							isReceived={isReceived}
							prioritizeImage={index < 4}
							onClick={(event) => onSelectLetter(letter, isReceived, event.currentTarget)}
						/>
					</li>
				);
			})}
		</ul>
	);
});
