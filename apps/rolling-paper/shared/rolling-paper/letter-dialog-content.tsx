import type { ComponentProps } from 'react';

import { DialogContent, dimModalEdge } from '@/shared/components/ui';
import { cn } from '@/shared/utils';

import styles from './letter-dialog-content.module.css';

interface LetterDialogContentProps extends Omit<ComponentProps<typeof DialogContent>, 'backdrop'> {
	pageBackdrop?: boolean;
}

const letterBackdrop = {
	gradient: 'var(--background-image-rp-editor)',
	top: 'var(--color-rp-editor-top)',
	bottom: 'var(--color-rp-editor-bottom)',
};

export const letterDialogDimmedEdges = {
	top: dimModalEdge(letterBackdrop.top),
	bottom: dimModalEdge(letterBackdrop.bottom),
};

export function LetterDialogContent({
	pageBackdrop,
	overlayClassName,
	...props
}: LetterDialogContentProps) {
	return (
		<DialogContent
			{...props}
			backdrop={letterBackdrop}
			overlayClassName={cn(
				'rp-editor-glow',
				!pageBackdrop &&
					'motion-safe:data-[state=open]:fade-in-100 motion-safe:data-[state=closed]:animate-none!',
				styles.overlay,
				pageBackdrop ? styles.pageBackdrop : null,
				overlayClassName,
			)}
		/>
	);
}
