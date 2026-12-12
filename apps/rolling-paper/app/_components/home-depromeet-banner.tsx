import { Txt } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';

export function HomeDepromeetBanner() {
	return (
		<div className="px-4 py-4">
			<a
				href="https://www.depromeet.com/"
				target="_blank"
				rel="noopener noreferrer"
				className="bg-rp-night-900 text-rp-cream relative isolate flex min-h-22 items-center justify-between gap-3 overflow-hidden rounded-lg bg-[linear-gradient(#111630_6%,#1d2968_50%,#39458a_74%,#465498_84%,#7478af)] p-5 break-keep"
			>
				<svg
					aria-hidden="true"
					viewBox="0 0 94.54 94.54"
					className="pointer-events-none absolute -top-7.5 right-9.5 -z-10 size-23.5 rotate-17 mask-[linear-gradient(black,transparent)] fill-[#5366cb]/70"
				>
					<path d="M 47.27 0 C 72.17 0 92.57 19.25 94.41 43.69 L 55.82 43.69 L 68.27 31.23 L 63.55 26.5 L 50.85 39.2 L 50.85 21.49 L 44.41 21.49 L 44.41 39.44 L 31.47 26.51 L 26.75 31.23 L 39.2 43.69 L 21.49 43.69 L 21.49 50.85 L 39.2 50.85 L 26.74 63.31 L 31.47 68.03 L 44.41 55.1 L 44.41 73.05 L 50.85 73.05 L 50.85 55.34 L 63.55 68.03 L 68.27 63.31 L 55.82 50.85 L 94.41 50.85 C 92.58 75.28 72.17 94.54 47.27 94.54 C 21.16 94.54 0 73.38 0 47.27 C 0 21.16 21.16 0 47.27 0 Z" />
				</svg>
				<Snowfall className="absolute opacity-65 [&>span::before]:scale-50" />
				<Txt as="span" variant="body1" weight="semibold">
					롤링페이퍼 서비스를 만든 디프만,
					<br />
					혹시 더 궁금하다면?
				</Txt>
				<svg
					aria-hidden="true"
					viewBox="-3.33 -3.33 24 24"
					className="size-6 flex-none fill-current"
				>
					<path d="M 3.6 1.25 C 3.6 0.56 4.16 0 4.85 0 L 16.1 0 C 16.79 0 17.35 0.56 17.35 1.25 L 17.35 12.5 C 17.35 13.19 16.79 13.75 16.1 13.75 C 15.41 13.75 14.85 13.19 14.85 12.5 L 14.85 4.27 L 2.13 16.98 C 1.65 17.47 0.85 17.47 0.37 16.98 C -0.12 16.49 -0.12 15.7 0.37 15.22 L 13.08 2.5 L 4.85 2.5 C 4.16 2.5 3.6 1.94 3.6 1.25 Z" />
				</svg>
			</a>
		</div>
	);
}
