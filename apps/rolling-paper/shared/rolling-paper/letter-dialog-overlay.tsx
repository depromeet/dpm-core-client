import { DialogOverlay, DialogPortal } from '@depromeet/dpm-system';

export function LetterDialogOverlay() {
	return (
		<DialogPortal>
			<DialogOverlay className="rp-editor-glow bg-rp-editor-bottom bg-rp-editor motion-safe:data-[state=open]:fade-in-100 motion-safe:data-[state=closed]:animate-none!" />
		</DialogPortal>
	);
}
