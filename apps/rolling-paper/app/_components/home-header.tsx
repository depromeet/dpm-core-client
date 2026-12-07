'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { FEEDBACK_URL } from '@/shared/constants';
import { AppLayout } from '@/shared/layout';
import {
	useAppConfig,
	useBridgeStatus,
	useBridgeStore,
	useOpenExternalUrl,
} from '@/shared/webview';

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

// TODO: 유저 인증 이후 디퍼가 아니면 마이페이지 보여주기
export function HomeHeader({ showMyPage }: { showMyPage: boolean }) {
	const { isApp } = useAppConfig();
	const { openExternalUrl } = useOpenExternalUrl();

	const isHydrated = useSyncExternalStore(
		subscribeToHydration,
		getClientSnapshot,
		getServerSnapshot,
	);
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const closeRollingPaper = useBridgeStore((bridge) => bridge.closeRollingPaper);
	const hasCloseMethod = isNativeMethodAvailable('closeRollingPaper');
	const canClose = isHydrated && isWebViewBridgeAvailable && hasCloseMethod;
	const showBackButton = isApp && (!isHydrated || !isWebViewBridgeAvailable || hasCloseMethod);

	return (
		<AppLayout.Header
			sticky={false}
			className="bg-rp-night-950 relative z-10"
			leftAddon={
				showBackButton ? (
					<AppLayout.Header.Back
						className="text-rp-label-night flex size-11 items-center"
						onBack={closeRollingPaper}
						disabled={!canClose}
						aria-label="뒤로가기"
					/>
				) : null
			}
			rightAddon={
				showMyPage ? (
					<Link href="/mypage" className="text-rp-label-night flex min-h-11 items-center">
						<Txt as="span" variant="body1">
							마이페이지
						</Txt>
					</Link>
				) : (
					<button type="button" onClick={() => openExternalUrl(FEEDBACK_URL)}>
						<Txt as="span" className="text-rp-label-night" variant="body2">
							의견 남기기
						</Txt>
					</button>
				)
			}
		/>
	);
}
