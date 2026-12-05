import { DialogOverlay, DialogPortal } from '@depromeet/dpm-system';

import { cn } from '../utils';

interface LetterDialogOverlayProps {
	className?: string;
}

export function LetterDialogOverlay({ className }: LetterDialogOverlayProps) {
	return (
		<DialogPortal>
			<DialogOverlay
				className={cn(
					'rp-editor-glow bg-rp-editor-bottom bg-rp-editor motion-safe:data-[state=open]:fade-in-100 motion-safe:data-[state=closed]:animate-none!',
					className,
				)}
			/>
		</DialogPortal>
	);
}
