'use client';

import type { ComponentProps } from 'react';
import { DrawerContent as SystemDrawerContent, DrawerPortal } from '@depromeet/dpm-system';

import { ModalEdges, type ModalEdgeColors } from './modal-backdrop';

interface DrawerContentProps extends ComponentProps<typeof SystemDrawerContent> {
	edgeColors?: ModalEdgeColors;
}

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
