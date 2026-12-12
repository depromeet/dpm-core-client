'use client';

import { useEffect, useRef } from 'react';

import { Snowfall } from '@/shared/components';

// Figma 홈 프레임 기준으로 x는 너비 비율, y와 지름은 px로 기록합니다.
const stars = [
	[89.8, 122.4, 2.5, 0.45],
	[25, 179.28, 2.2, 0.85],
	[61.5, 238.32, 3.5, 0.85],
	[71.9, 298.08, 3.1, 0.45],
	[42.6, 173.16, 3.4, 0.85],
	[95.1, 167.04, 2.7, 0.85],
	[28.3, 258.12, 3, 0.45],
	[45.9, 18, 3, 0.85],
	[74.8, 45.36, 3.6, 0.85],
	[34, 191.52, 2.2, 0.45],
	[29.2, 194.76, 2.4, 0.85],
	[83.1, 312.84, 2.7, 0.85],
	[64.9, 176.04, 2.2, 0.45],
	[92.9, 15.84, 3, 0.85],
	[8, 108, 2.8, 0.85],
	[15, 223.2, 2.4, 0.45],
] as const;

const snowflakeGroups = [
	{
		opacity: 0.4,
		blur: 0.75,
		positions: [
			[55.33, 68.13, 2.49],
			[43.73, 298.77, 2.24],
			[86.72, 347.76, 2.08],
			[28.06, 460.94, 2.41],
			[7.56, 294.15, 2.66],
			[66.3, 93.21, 2.24],
			[48.08, 103.96, 2.56],
			[92.66, 572.23, 2.05],
			[43.83, 563.86, 2.12],
			[41.36, 324.68, 2.19],
			[27.71, 100.53, 2.67],
			[43.97, 137.23, 2.99],
			[32.6, 90.62, 2.55],
			[34.7, 206.53, 2.77],
			[91.39, 140.8, 2.08],
			[46.44, 139.26, 2.88],
		],
	},
	{
		opacity: 0.75,
		blur: 0.3,
		positions: [
			[39.64, 447.75, 4.21],
			[13.42, 132.08, 4.31],
			[8.9, 28.11, 3.9],
			[67.19, 381.67, 3.82],
			[32.06, 258.58, 4.91],
			[43.3, 494.67, 3.99],
			[43.35, 155.8, 3.9],
			[73.31, 77.77, 3.47],
			[75.64, 506.44, 3.54],
			[91.45, 507.63, 4.94],
		],
	},
	{
		opacity: 0.45,
		blur: 1.5,
		positions: [
			[61.47, 328.36, 10.99],
			[31.07, 225.89, 8.1],
			[37.78, 396.67, 8.86],
			[25.61, 537.35, 10.95],
			[34.54, 344.6, 8.03],
		],
	},
] as const;

const snowflakes = snowflakeGroups.flatMap(({ opacity, blur, positions }) =>
	positions.map(([left, top, size]) => ({
		left,
		progress: top / 652,
		size,
		opacity,
		blur,
	})),
);

export function HomeSnowfall() {
	const layerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const layer = layerRef.current;
		if (!layer || typeof IntersectionObserver === 'undefined') {
			return;
		}

		const observer = new IntersectionObserver(([entry]) => {
			if (entry) {
				layer.toggleAttribute('data-snowfall-paused', !entry.isIntersecting);
			}
		});
		observer.observe(layer);

		return () => observer.disconnect();
	}, []);

	return (
		<>
			<div className="pointer-events-none absolute inset-x-0 top-0 -z-3" aria-hidden="true">
				{stars.map(([left, top, size, opacity]) => (
					<span
						key={`${left}-${top}`}
						className="bg-rp-cream absolute rounded-full"
						style={{ left: `${left}%`, top, width: size, height: size, opacity }}
					/>
				))}
			</div>
			<Snowfall ref={layerRef} className="absolute text-white" flakes={snowflakes} />
		</>
	);
}
