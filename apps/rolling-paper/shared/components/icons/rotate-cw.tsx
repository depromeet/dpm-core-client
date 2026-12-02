import type { ComponentProps } from 'react';

export function RotateCw(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="20"
			height="20"
			viewBox="0 0 20 20"
			fill="none"
			stroke="currentColor"
			aria-hidden="true"
			{...props}
		>
			<path
				d="M16 8C15.2 5.1 12.6 3 9.5 3C5.9 3 3 5.9 3 9.5C3 13.1 5.9 16 9.5 16C12.1 16 14.4 14.5 15.4 12.3M11 8H16V3"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
