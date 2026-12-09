import { AppLayout } from '../layout';
import { cn } from '../utils';

interface LetterDialogOverlayProps {
	className?: string;
	pageBackdrop?: boolean;
}

export function LetterDialogOverlay({ className, pageBackdrop }: LetterDialogOverlayProps) {
	return (
		<AppLayout.DialogOverlay
			pageBackdrop={pageBackdrop}
			className={cn(
				'rp-editor-glow bg-rp-editor-bottom bg-rp-editor motion-safe:data-[state=open]:fade-in-100 motion-safe:data-[state=closed]:animate-none!',
				className,
			)}
		/>
	);
}
