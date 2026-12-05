import Link from 'next/link';
import type { ReactNode } from 'react';

import { ChevronLeft } from '@/shared/components/icons';
import { AppLayout } from '@/shared/layout';

interface InboxHeaderProps {
	children: ReactNode;
}

export function InboxHeader({ children }: InboxHeaderProps) {
	return (
		<AppLayout.Header
			data-rp-inbox-header
			className="bg-rp-night-950"
			bottomAddon={children}
			leftAddon={
				<Link
					href="/"
					replace
					aria-label="뒤로 가기"
					className="text-rp-label-night-assistive flex min-h-11 min-w-11 items-center"
				>
					<ChevronLeft aria-hidden="true" />
				</Link>
			}
		>
			<AppLayout.Header.Title>내 롤링페이퍼</AppLayout.Header.Title>
		</AppLayout.Header>
	);
}
