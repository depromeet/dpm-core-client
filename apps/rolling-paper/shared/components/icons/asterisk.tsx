import type { ComponentProps } from 'react';

export function Asterisk(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="24"
			height="24"
			viewBox="0 0 56 56"
			fill="none"
			stroke="currentColor"
			aria-hidden="true"
			{...props}
		>
			<path
				d="M28 12.25V43.75M39.1369 16.8631L16.8631 39.1369M39.1369 39.1371L16.8631 16.8632M43.75 28.0001L12.25 28.0001"
				strokeWidth="3.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
