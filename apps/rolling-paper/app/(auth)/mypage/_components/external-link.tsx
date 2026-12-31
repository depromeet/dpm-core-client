'use client';

import type { ReactNode } from 'react';

import { useOpenExternalUrl } from '@/shared/webview';

interface ExternalLinkProps {
	href: string;
	className?: string;
	children: ReactNode;
}

export function ExternalLink({ href, className, children }: ExternalLinkProps) {
	const { openExternalUrl } = useOpenExternalUrl();

	return (
		<button className={className} onClick={() => openExternalUrl(href)}>
			{children}
		</button>
	);
}
