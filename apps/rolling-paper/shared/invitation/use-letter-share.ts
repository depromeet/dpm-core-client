'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useMutation } from '@tanstack/react-query';

import { withRollingPaperAcquisition } from '@/shared/analytics';
import { rollingPaperMutations } from '@/shared/api/rolling-paper';
import { getMobileOS } from '@/shared/utils';
import {
	useAppConfig,
	useAppSessionReady,
	useBridgeStatus,
	useBridgeStore,
} from '@/shared/webview';

import { getGiftPath, getInvitationPath, invitationShareMessage } from './invitation';

const copyErrorMessage = '초대장 링크를 복사하지 못했어요. 다시 시도해 주세요.';

interface GiftLink {
	token: string;
	senderName: string;
}

function isMobileBrowser() {
	const isDesktopModeIPad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
	return getMobileOS(navigator.userAgent) !== null || isDesktopModeIPad;
}

function canShareInBrowser() {
	return isMobileBrowser() && typeof navigator.share === 'function';
}

export function useLetterShare() {
	const active = useRef(false);
	const prepared = useRef<string | null>(null);
	const [isSharing, setIsSharing] = useState(false);

	const { isApp, platform } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const shareText = useBridgeStore((bridge) => bridge.shareText);
	const isAppSessionReady = useAppSessionReady();
	const { mutate: createInvite, isPending } = useMutation({
		...rollingPaperMutations.createInvite,
		onSuccess: ({ inviteSlug }) => {
			if (!active.current) {
				return;
			}
			if (!canShareNatively() && navigator.userActivation?.isActive === false) {
				prepared.current = inviteSlug;
				toast.info('초대장 링크가 준비됐어요. 버튼을 다시 눌러 주세요.');
				return;
			}
			void shareLink({ slug: inviteSlug });
		},
		onError: () => {
			if (active.current) {
				toast.error('초대장 링크를 만들지 못했어요. 다시 시도해 주세요.');
			}
		},
	});

	useEffect(() => {
		active.current = true;
		return () => {
			active.current = false;
		};
	}, []);

	const canShareNatively = () =>
		isApp &&
		platform === 'android' &&
		isWebViewBridgeAvailable &&
		isNativeMethodAvailable('shareText');

	const ensureGiftShareSupported = () => {
		if (!isMobileBrowser() || canShareNatively() || typeof navigator.share === 'function') {
			return true;
		}
		toast.error('이 브라우저에서는 공유창을 열 수 없어요. 기본 브라우저에서 시도해 주세요.');
		return false;
	};

	const share = (gift?: GiftLink) => {
		if (isPending || isSharing || !isAppSessionReady) {
			return;
		}
		if (gift) {
			if (ensureGiftShareSupported()) {
				return shareLink(gift);
			}
			return;
		}
		if (prepared.current) {
			const slug = prepared.current;
			prepared.current = null;
			return shareLink({ slug });
		}
		if (!canShareNatively() && !canShareInBrowser() && !navigator.clipboard?.writeText) {
			toast.error(copyErrorMessage);
			return;
		}
		createInvite();
	};

	const shareLink = async (link: GiftLink | { slug: string }) => {
		const gift = 'token' in link;
		const native = canShareNatively();
		const canShare = canShareInBrowser();
		const canCopy = typeof navigator.clipboard?.writeText === 'function';

		setIsSharing(true);

		try {
			const message = gift
				? `${link.senderName}님이 롤링페이퍼를 남겼어요`
				: invitationShareMessage;
			const path = gift ? getGiftPath(link.token) : getInvitationPath(link.slug);
			const invitationUrl = new URL(path, window.location.origin);
			if (native || canShare) {
				try {
					const shareUrl = native
						? invitationUrl
						: withRollingPaperAcquisition(invitationUrl, 'webShare');
					const text = `${message}\n${shareUrl.href}`;
					if (native) {
						await shareText(text);
					} else {
						await navigator.share({ text });
					}
					return;
				} catch (error) {
					// 공유 취소 시 클립보드 복사로 이어지지 않도록 종료
					if (error instanceof DOMException && error.name === 'AbortError') {
						return;
					}
					if (gift) {
						toast.info('공유창을 열지 못했어요. 다시 공유하기를 눌러 주세요.');
						return;
					}
				}
			}

			if (!canCopy) {
				toast.error(copyErrorMessage);
				return;
			}

			const url = withRollingPaperAcquisition(invitationUrl, 'copyLink').href;
			try {
				await navigator.clipboard.writeText(`${message}\n${url}`);
				toast.success('링크를 복사했어요');
			} catch {
				toast.error(copyErrorMessage);
			}
		} catch {
			toast.error('초대장 링크를 만들지 못했어요. 다시 시도해 주세요.');
		} finally {
			setIsSharing(false);
		}
	};

	return { share, ensureGiftShareSupported, isSharing: isPending || isSharing, isAppSessionReady };
}
