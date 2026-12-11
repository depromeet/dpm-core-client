import { memo, type CSSProperties, type Ref } from 'react';

import { cn } from '../utils';
import styles from './snowfall.module.css';

interface Snowflake {
	left: number;
	progress: number;
	size: number;
	opacity: number;
	blur: number;
}

interface SnowfallProps {
	className?: string;
	flakes?: readonly Snowflake[];
	ref?: Ref<HTMLDivElement>;
}

const defaultSnowflakes = Array.from({ length: 20 }, (_, index) => {
	const size = 8 + (index % 4);

	return {
		left: 3 + ((index * 37 + 11) % 94),
		progress: ((index * 29 + 7) % 97) / 97,
		size,
		opacity: 0.45,
		blur: size < 10 ? 1.5 : 0.6,
	};
});

export const Snowfall = memo(function Snowfall({
	className,
	flakes = defaultSnowflakes,
	ref,
}: SnowfallProps) {
	return (
		<div
			ref={ref}
			className={cn(
				'text-rp-cream pointer-events-none fixed inset-0 -z-1 overflow-hidden',
				className,
			)}
			aria-hidden="true"
		>
			{flakes.map(({ left, progress, size, opacity, blur }, index) => {
				const duration = 9 + (index % 5) * 2;
				const style = {
					left: `${left}%`,
					opacity,
					'--size': `${size}px`,
					'--blur': `${blur}px`,
					'--position': `${progress * 100}%`,
					'--duration': `${duration}s`,
					'--delay': `${-progress * duration}s`,
				} as CSSProperties;

				return <span key={`${left}-${progress}`} className={styles.flake} style={style} />;
			})}
		</div>
	);
});
