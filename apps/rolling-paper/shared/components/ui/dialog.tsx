'use client';

import type { CSSProperties, ComponentProps } from 'react';
import {
	DialogContent as SystemDialogContent,
	DialogOverlay,
	DialogPortal,
} from '@depromeet/dpm-system';

import { cn } from '@/shared/utils';

import styles from './dialog.module.css';
import { defaultModalDim, ModalEdges, type ModalBackdrop } from './modal-backdrop';

export interface DialogContentProps extends ComponentProps<typeof SystemDialogContent> {
	backdrop?: ModalBackdrop;
	overlayClassName?: string;
}

export {
	DIALOG_FADEOUT_DURATION,
	Dialog,
	DialogClose,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogOverlay,
	DialogPortal,
	DialogTitle,
	DialogTrigger,
	type DialogProps,
} from '@depromeet/dpm-system';

export function DialogContent({
	backdrop,
	overlayClassName,
	showOverlay = true,
	style,
	...props
}: DialogContentProps) {
	const gradient = backdrop?.gradient;
	const dim = backdrop?.dim ?? (gradient ? 'transparent' : defaultModalDim);
	const contentStyle = gradient
		? ({ ...style, '--dialog-header-background': backdrop.top } as CSSProperties)
		: style;

	return (
		<>
			{showOverlay ? (
				<DialogPortal>
					<DialogOverlay
						className={cn(gradient ? styles.gradient : null, overlayClassName)}
						style={{ backgroundColor: dim, backgroundImage: gradient }}
					/>
					<ModalEdges
						top={backdrop?.top ?? dim}
						bottom={backdrop?.bottom ?? dim}
						paint={Boolean(gradient)}
					/>
				</DialogPortal>
			) : null}
			<SystemDialogContent {...props} style={contentStyle} showOverlay={false} />
		</>
	);
}
