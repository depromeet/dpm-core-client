'use client';

import type { ComponentProps } from 'react';
import { DrawerContent as SystemDrawerContent, DrawerPortal } from '@depromeet/dpm-system';

import { ModalEdges, type ModalEdgeColors } from './modal-backdrop';

export interface DrawerContentProps extends ComponentProps<typeof SystemDrawerContent> {
	edgeColors?: ModalEdgeColors;
}

export {
	Drawer,
	DrawerClose,
	DrawerDescription,
	DrawerFooter,
	DrawerHeader,
	DrawerOverlay,
	DrawerPortal,
	DrawerTitle,
	DrawerTrigger,
	type DrawerHeaderProps,
	type DrawerProps,
} from '@depromeet/dpm-system';

export function DrawerContent({ edgeColors, ...props }: DrawerContentProps) {
	return (
		<>
			<SystemDrawerContent {...props} />
			<DrawerPortal>
				<ModalEdges {...edgeColors} />
			</DrawerPortal>
		</>
	);
}
