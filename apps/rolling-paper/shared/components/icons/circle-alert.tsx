import type { ComponentProps } from 'react';

export function CircleAlert(props: ComponentProps<'svg'>) {
	return (
		<svg width="24" height="24" viewBox="0 0 13 13" fill="none" aria-hidden="true" {...props}>
			<path
				d="M11.9154 6.50004C11.9154 9.49158 9.49024 11.9167 6.4987 11.9167C3.50716 11.9167 1.08203 9.49158 1.08203 6.50004C1.08203 3.5085 3.50716 1.08337 6.4987 1.08337C9.49024 1.08337 11.9154 3.5085 11.9154 6.50004Z"
				stroke="currentColor"
				strokeWidth="1.08333"
			/>
			<path
				d="M6.5 4.33333V6.5M6.5 8.66667H6.50542"
				stroke="currentColor"
				strokeWidth="1.08333"
				strokeLinecap="round"
			/>
		</svg>
	);
}
