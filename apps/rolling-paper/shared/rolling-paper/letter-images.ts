import type { StaticImageData } from 'next/image';

import bellsCard from '@/public/letter-assets/bells-card.webp';
import bellsLetter from '@/public/letter-assets/bells-letter.webp';
import bellsThumbnail from '@/public/letter-assets/bells-thumbnail.webp';
import hollyCard from '@/public/letter-assets/holly-card.webp';
import hollyLetter from '@/public/letter-assets/holly-letter.webp';
import hollyThumbnail from '@/public/letter-assets/holly-thumbnail.webp';
import snowmanCard from '@/public/letter-assets/snowman-card.webp';
import snowmanLetter from '@/public/letter-assets/snowman-letter.webp';
import snowmanThumbnail from '@/public/letter-assets/snowman-thumbnail.webp';
import treeCard from '@/public/letter-assets/tree-card.webp';
import treeLetter from '@/public/letter-assets/tree-letter.webp';
import treeThumbnail from '@/public/letter-assets/tree-thumbnail.webp';

export type LetterPaper = 'holly' | 'bells' | 'tree' | 'snowman';

export const letterCardSizes = '(max-width: 512px) calc(50vw - 22px), 234px';

export const letterCardImages = {
	bells: bellsCard,
	holly: hollyCard,
	snowman: snowmanCard,
	tree: treeCard,
} satisfies Record<LetterPaper, StaticImageData>;

export const letterImages = {
	bells: bellsLetter,
	holly: hollyLetter,
	snowman: snowmanLetter,
	tree: treeLetter,
} satisfies Record<LetterPaper, StaticImageData>;

export const letterThumbnailImages = {
	bells: bellsThumbnail,
	holly: hollyThumbnail,
	snowman: snowmanThumbnail,
	tree: treeThumbnail,
} satisfies Record<LetterPaper, StaticImageData>;
