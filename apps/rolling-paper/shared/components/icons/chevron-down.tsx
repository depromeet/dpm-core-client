import type { ComponentProps } from 'react';

export function ChevronDown(props: ComponentProps<'svg'>) {
	return (
		<svg
			width="12"
			height="12"
			viewBox="0 0 12 11.9992"
			fill="currentColor"
			aria-hidden="true"
			{...props}
		>
			<path d="M10.5183 4.21784C10.694 4.0421 10.694 3.75724 10.5183 3.58151C10.3425 3.40577 10.0577 3.40577 9.88192 3.58151L6.00009 7.46334L2.11825 3.58151L2.08427 3.55045C1.90752 3.40627 1.64669 3.41675 1.48192 3.58151C1.31716 3.74627 1.30668 4.0071 1.45087 4.18385L1.48192 4.21784L5.68192 8.41784C5.85766 8.59357 6.14252 8.59357 6.31825 8.41784L10.5183 4.21784Z" />
		</svg>
	);
}
