import { randomInt } from 'node:crypto';

import { mockLetters } from '../_data/mock-letters';
import { RecipientLetterList } from './recipient-letter-list';

interface RecipientLettersProps {
	name: string;
	memberId: string;
	writeHref: string;
}

export function RecipientLetters({ name, memberId, writeHref }: RecipientLettersProps) {
	const letters = mockLetters.map((letter) => ({ ...letter, angle: randomInt(-3, 4) }));

	return (
		<RecipientLetterList name={name} letters={letters} memberId={memberId} writeHref={writeHref} />
	);
}
