import type { ReactNode } from 'react';

interface SafeAreaAppLayoutProps {
	children: ReactNode;
}

export function SafeAreaAppLayout({ children }: SafeAreaAppLayoutProps) {
	return (
		<main className="pt-safe-area-top pr-safe-area-right pb-safe-area-bottom pl-safe-area-left flex min-h-dvh w-full flex-col">
			{children}
		</main>
	);
}
