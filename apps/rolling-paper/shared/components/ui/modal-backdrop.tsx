import type { Ref } from 'react';

import { cn } from '@/shared/utils';

import styles from './modal-backdrop.module.css';

interface ModalEdgeColors {
	top?: string;
	bottom?: string;
}

type ModalBackdrop =
	| (ModalEdgeColors & { dim?: string; gradient?: never })
	| (Required<ModalEdgeColors> & { gradient: string; dim?: string });

interface ModalEdgesProps extends ModalEdgeColors {
	paint?: boolean;
	ref?: Ref<HTMLSpanElement>;
}

const defaultModalDim = 'var(--color-rp-background-dimmer-night)';

export function dimModalEdge(color: string) {
	return `color-mix(in srgb, ${color}, var(--color-rp-night-950) 60%)`;
}

export function ModalEdges({
	top = defaultModalDim,
	bottom = defaultModalDim,
	paint,
	ref,
}: ModalEdgesProps) {
	return (
		<span ref={ref} data-modal-edges="" className={cn(styles.edges, paint ? styles.paint : null)}>
			<span className={styles.top} style={{ backgroundColor: top }} />
			<span className={styles.bottom} style={{ backgroundColor: bottom }} />
		</span>
	);
}

export { defaultModalDim };
export type { ModalBackdrop, ModalEdgeColors };
