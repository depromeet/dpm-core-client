import type { CSSProperties } from 'react';

import styles from './home-rolling-paper-banner-snowfall.module.css';

const snowflakes = Array.from({ length: 20 }, (_, index) => {
	const progress = ((index * 29 + 7) % 97) / 97;
	const duration = 9 + (index % 5) * 2;
	const size = 2 + (index % 4);

	return {
		left: `${3 + ((index * 37 + 11) % 94)}%`,
		opacity: index % 3 === 0 ? 0.85 : 0.45,
		'--size': `${size}px`,
		'--position': `${progress * 100}%`,
		'--duration': `${duration}s`,
		'--delay': `${-progress * duration}s`,
	} as CSSProperties;
});

export function HomeRollingPaperBannerSnowfall() {
	return (
		<span className="pointer-events-none absolute inset-0" aria-hidden="true">
			{snowflakes.map((style) => (
				<span
					key={style.left}
					className={`${styles.flake} absolute inset-y-0 transform-[translateY(var(--position))] before:block before:size-(--size) before:rounded-full before:bg-[#fff6e3]`}
					style={style}
				/>
			))}
		</span>
	);
}
