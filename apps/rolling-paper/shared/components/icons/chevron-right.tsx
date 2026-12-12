import type { ComponentProps } from 'react';

export function ChevronRight(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			{...props}
		>
			<title>chevron-right</title>
			<path d="M9 6L15 12L9 18" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}
