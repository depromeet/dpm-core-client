import { memo, type CSSProperties } from 'react';

import styles from './snowfall.module.css';

const snowflakes = Array.from({ length: 20 }, (_, index) => {
	const progress = ((index * 29 + 7) % 97) / 97;
	const duration = 9 + (index % 5) * 2;
	const size = 2 + (index % 4);

	return {
		left: `${3 + ((index * 37 + 11) % 94)}%`,
		opacity: index % 3 === 0 ? 0.65 : 0.35,
		'--size': `${size}px`,
		'--blur': size < 4 ? '1.5px' : '0.6px',
		'--position': `${progress * 100}%`,
		'--duration': `${duration}s`,
		'--delay': `${-progress * duration}s`,
	} as CSSProperties;
});

export const Snowfall = memo(function Snowfall() {
	return (
		<div className="pointer-events-none fixed inset-0 -z-1 overflow-hidden" aria-hidden="true">
			{snowflakes.map((style) => (
				<span key={style.left} className={styles.flake} style={style} />
			))}
		</div>
	);
});
