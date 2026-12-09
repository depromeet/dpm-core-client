'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { useClarity } from '@/shared/providers/rolling-paper-clarity-adapter';

interface MemberResultLinkProps {
	memberId: number;
	className: string;
	children: ReactNode;
}

export function MemberResultLink({ memberId, className, children }: MemberResultLinkProps) {
	const { track } = useClarity();

	return (
		<Link
			href={`/members/${memberId}`}
			onClick={() => track(CLARITY_ACTION_ID.RP_FINDER.DIPPER_CLICK)}
			className={className}
		>
			{children}
		</Link>
	);
}
