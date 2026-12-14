'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { ChevronLeft, Share } from '@/shared/components/icons';
import { InvitationShareTrigger } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { tryCloseRollingPaper, useAppConfig } from '@/shared/webview';

const backClassName = 'text-rp-label-night-assistive flex min-h-11 min-w-11 items-center';

interface InboxHeaderProps {
	children: ReactNode;
	memberName?: string;
}

export function InboxHeader({ children, memberName }: InboxHeaderProps) {
	const { isFromCoreMyPage } = useAppConfig();

	return (
		<AppLayout.Header
			className="bg-rp-night-950"
			bottomAddon={children}
			leftAddon={
				<Link
					href="/"
					replace
					aria-label="뒤로 가기"
					className={backClassName}
					onNavigate={(event) => {
						if (isFromCoreMyPage && tryCloseRollingPaper()) {
							event.preventDefault();
						}
					}}
				>
					<ChevronLeft aria-hidden="true" />
				</Link>
			}
			rightAddon={
				memberName !== undefined ? (
					<InvitationShareTrigger>
						<button
							type="button"
							aria-label="초대장 공유"
							className="relative cursor-pointer after:absolute after:-inset-2.5"
						>
							<Share aria-hidden="true" />
						</button>
					</InvitationShareTrigger>
				) : null
			}
		>
			<AppLayout.Header.Title>내 롤링페이퍼</AppLayout.Header.Title>
		</AppLayout.Header>
	);
}
