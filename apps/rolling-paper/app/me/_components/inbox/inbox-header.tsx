'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { ChevronLeft, Share } from '@/shared/components/icons';
import { InvitationShareBottomSheet } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { useAppConfig, useBridgeStatus, useBridgeStore } from '@/shared/webview';

const backClassName = 'text-rp-label-night-assistive flex min-h-11 min-w-11 items-center';

interface InboxHeaderProps {
	children: ReactNode;
	memberName?: string;
}

export function InboxHeader({ children, memberName }: InboxHeaderProps) {
	const closeRollingPaper = useBridgeStore((bridge) => bridge.closeRollingPaper);
	const { isFromCoreMyPage } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const canCloseStack =
		isFromCoreMyPage && isWebViewBridgeAvailable && isNativeMethodAvailable('closeRollingPaper');

	return (
		<AppLayout.Header
			data-rp-inbox-header
			className="bg-rp-night-950"
			bottomAddon={children}
			leftAddon={
				canCloseStack ? (
					<button
						type="button"
						aria-label="뒤로 가기"
						className={backClassName}
						onClick={() => closeRollingPaper()}
					>
						<ChevronLeft aria-hidden="true" />
					</button>
				) : (
					<Link href="/" replace aria-label="뒤로 가기" className={backClassName}>
						<ChevronLeft aria-hidden="true" />
					</Link>
				)
			}
			rightAddon={
				memberName !== undefined ? (
					<InvitationShareBottomSheet memberName={memberName}>
						<button
							type="button"
							aria-label="초대장 공유"
							className="relative cursor-pointer after:absolute after:-inset-2.5"
						>
							<Share aria-hidden="true" />
						</button>
					</InvitationShareBottomSheet>
				) : null
			}
		>
			<AppLayout.Header.Title>내 롤링페이퍼</AppLayout.Header.Title>
		</AppLayout.Header>
	);
}
