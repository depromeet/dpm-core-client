import type { ComponentProps } from 'react';

export function DoubleChevronDown(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="24"
			height="24"
			viewBox="0 0 31 31"
			fill="none"
			stroke="currentColor"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			{...props}
		>
			<path
				d="m5.1 10 10.5 7.79L26.1 10M5.1 18.44l10.5 7.79 10.5-7.79"
				strokeWidth={1.5}
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
