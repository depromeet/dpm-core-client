import type { ComponentProps } from 'react';

export function ChevronLeft(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<title>chevron-left</title>
			<path d="M15 18L9 12L15 6" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
		</svg>
	);
}
