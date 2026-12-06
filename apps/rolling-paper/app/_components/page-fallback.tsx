import type { ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';

interface PageFallbackProps {
	title: string;
	description: string;
	illustration: ReactNode;
	children: ReactNode;
}

export function PageFallback({ title, description, illustration, children }: PageFallbackProps) {
	return (
		<main
			aria-labelledby="page-fallback-title"
			className="rp-wide-background text-rp-label-night flex min-h-dvh items-center justify-center px-5 pt-[max(2rem,var(--spacing-safe-area-top))] pb-[max(2rem,var(--spacing-safe-area-bottom))] text-center [--rp-wide-background-image:var(--background-image-rp-night)]"
		>
			<div className="flex w-full max-w-72 flex-col items-center">
				{illustration}
				<Txt as="h1" variant="headline1" weight="bold" id="page-fallback-title" className="mt-6">
					{title}
				</Txt>
				<Txt variant="body2" className="text-rp-label-night-assistive mt-2 break-keep">
					{description}
				</Txt>
				<div className="mt-8 flex w-full flex-col gap-2">{children}</div>
			</div>
		</main>
	);
}
