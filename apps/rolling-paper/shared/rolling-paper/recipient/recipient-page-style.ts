import { cn } from '@/shared/utils';

import styles from './recipient-page.module.css';

export const recipientPageClassName = cn(
	'rp-wide-background bg-rp-night-950 text-rp-label-night relative isolate h-dvh min-h-0 overflow-clip [--rp-wide-background-image:var(--background-image-rp-night)]',
	styles.page,
);
