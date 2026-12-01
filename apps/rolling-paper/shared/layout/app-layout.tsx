import type { ComponentPropsWithRef } from 'react';

import { cn } from '../utils';

const safeAreaClasses = {
	top: 'pt-safe-area-top',
	right: 'pr-safe-area-right',
	bottom: 'pb-safe-area-bottom',
	left: 'pl-safe-area-left',
} as const;

type SafeAreaEdge = keyof typeof safeAreaClasses;

interface AppLayoutProps extends ComponentPropsWithRef<'main'> {
	safeAreaEdges?: SafeAreaEdge[];
}

export function AppLayout({
	className,
	children,
	safeAreaEdges = ['top', 'right', 'bottom', 'left'],
	...props
}: AppLayoutProps) {
	return (
		<main
			className={cn(
				'flex min-h-dvh w-full flex-col',
				safeAreaEdges.map((edge) => safeAreaClasses[edge]),
				className,
			)}
			{...props}
		>
			{children}
		</main>
	);
}
