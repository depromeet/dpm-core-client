import type { ReactNode } from 'react';

interface AppShellProps {
	children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
	return <div className="relative mx-auto min-h-dvh max-w-lg bg-background-normal">{children}</div>;
}
