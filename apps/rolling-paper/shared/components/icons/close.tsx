import type { ComponentProps } from 'react';

export function Close(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			aria-hidden="true"
			{...props}
		>
			<path d="M18 6L6 18M6 6L18 18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}
