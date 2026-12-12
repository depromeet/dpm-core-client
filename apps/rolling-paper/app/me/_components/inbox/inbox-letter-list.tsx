import type { InboxLetter } from '../../_utils/letters';
import { InboxCard } from './inbox-card';
import { InboxEmptyState } from './inbox-empty-state';

interface InboxLetterListProps {
	letters: InboxLetter[];
	isReceived: boolean;
	memberName?: string;
	onSelectLetter: (letter: InboxLetter, isReceived: boolean) => void;
}

export function InboxLetterList({
	letters,
	isReceived,
	memberName,
	onSelectLetter,
}: InboxLetterListProps) {
	if (letters.length === 0) {
		return <InboxEmptyState isReceived={isReceived} memberName={memberName} />;
	}

	return (
		<ul className="grid grid-cols-2 gap-3 py-5 pr-[19px] pl-4">
			{letters.map((letter, index) => (
				<li key={letter.id}>
					<InboxCard
						letter={letter}
						isReceived={isReceived}
						prioritizeImage={index < 4}
						onClick={() => onSelectLetter(letter, isReceived)}
					/>
				</li>
			))}
		</ul>
	);
}
