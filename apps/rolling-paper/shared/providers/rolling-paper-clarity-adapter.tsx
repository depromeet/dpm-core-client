'use client';

import { usePathname } from 'next/navigation';
import type { PropsWithChildren } from 'react';
import { createClarity } from '@dpm-core/clarity';

import type { ClarityActionId, ClarityPageId } from '@/shared/constants/clarity';
import { getClarityPageId } from '@/shared/lib/clarity/page';

const { ClarityProvider, useClarity } = createClarity<ClarityActionId, ClarityPageId>();

interface RollingPaperClarityAdapterProps extends PropsWithChildren {
	projectId: string;
}

export function RollingPaperClarityAdapter({
	projectId,
	children,
}: RollingPaperClarityAdapterProps) {
	const pathname = usePathname();
	const pageId = getClarityPageId(pathname);

	return (
		<ClarityProvider projectId={projectId} pageId={pageId}>
			{children}
		</ClarityProvider>
	);
}

export { useClarity };
