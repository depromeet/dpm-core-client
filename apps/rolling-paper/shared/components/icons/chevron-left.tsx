import { type ComponentPropsWithoutRef, forwardRef } from 'react';

export const ChevronLeft = forwardRef<SVGSVGElement, ComponentPropsWithoutRef<'svg'>>(
	(props, ref) => {
		return (
			<svg
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				{...props}
				ref={ref}
			>
				<title>chevron-left</title>
				<path
					d="M15 18L9 12L15 6"
					stroke="currentColor"
					strokeWidth={2.2}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
		);
	},
);

ChevronLeft.displayName = 'ChevronLeft';
