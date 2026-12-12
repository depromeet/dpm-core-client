import type { ComponentProps } from 'react';

export function Check(props: ComponentProps<'svg'>) {
	return (
		<svg width="24" height="24" viewBox="0 0 12 12" fill="none" aria-hidden="true" {...props}>
			<path
				d="M2.5 6L5 8.5L9.5 3.5"
				stroke="currentColor"
				strokeWidth="1.75"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
