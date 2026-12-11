'use client';

import Link from 'next/link';
import { type Ref, useSyncExternalStore } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { FEEDBACK_URL } from '@/shared/constants';
import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';
import {
	useAppConfig,
	useBridgeStatus,
	useBridgeStore,
	useOpenExternalUrl,
} from '@/shared/webview';

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface HomeHeaderProps {
	ref: Ref<HTMLElement>;
	showMyPage: boolean;
}

// TODO: 유저 인증 이후 디퍼가 아니면 마이페이지 보여주기
export function HomeHeader({ ref, showMyPage }: HomeHeaderProps) {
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
			ref={ref}
			className={cn(
				'bg-rp-night-950 text-rp-label-night data-over-guide:bg-rp-blush-50 group z-20 transition-[background-color,color] duration-200 ease-out data-over-guide:text-label-normal',
				'supports-[((backdrop-filter:blur(8px))_or_(-webkit-backdrop-filter:blur(8px)))_and_(background-color:color-mix(in_oklab,white,transparent))]:data-over-guide:bg-rp-blush-50/86',
				// Safari가 상단 바 색을 읽을 수 있도록 헤더 맨 위 12px에는 블러를 적용하지 않음.
				'before:pointer-events-none before:absolute before:inset-x-0 before:top-3 before:bottom-0 before:-z-10',
				'supports-[((backdrop-filter:blur(8px))_or_(-webkit-backdrop-filter:blur(8px)))_and_(background-color:color-mix(in_oklab,white,transparent))]:data-over-guide:before:backdrop-blur-sm',
			)}
			leftAddon={
				showBackButton ? (
					<AppLayout.Header.Back
						className="text-rp-label-night-assistive flex size-11 items-center transition-colors duration-200 ease-out group-data-over-guide:text-label-normal"
						onBack={closeRollingPaper}
						disabled={!canClose}
						aria-label="뒤로가기"
					/>
				) : null
			}
			rightAddon={
				showMyPage ? (
					<Link href="/mypage" className="flex min-h-11 items-center">
						<Txt as="span" className="text-current" variant="body1">
							마이페이지
						</Txt>
					</Link>
				) : (
					<button type="button" onClick={() => openExternalUrl(FEEDBACK_URL)}>
						<Txt as="span" className="text-current" variant="body1">
							의견 남기기
						</Txt>
					</button>
				)
			}
		/>
	);
}
