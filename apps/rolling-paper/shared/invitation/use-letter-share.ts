'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { withRollingPaperAcquisition } from '@/shared/analytics';
import { getApiErrorStatus } from '@/shared/api';
import { rollingPaperMutations, rollingPaperQueries } from '@/shared/api/rolling-paper';
import { getMobileOS } from '@/shared/utils';
import {
	useAppConfig,
	useAppSessionReady,
	useBridgeStatus,
	useBridgeStore,
} from '@/shared/webview';

import { getGiftPath, getInvitationPath } from './invitation';

const copyErrorMessage = '초대장 링크를 복사하지 못했어요. 다시 시도해 주세요.';

function getLetterMessage(senderName: string) {
	return `${senderName}님이 롤링페이퍼를 남겼어요`;
}

function withMessage(url: string, message?: string) {
	return message ? `${message}\n${url}` : url;
}

function isMobileBrowser() {
	const isDesktopModeIPad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
	return getMobileOS(navigator.userAgent) !== null || isDesktopModeIPad;
}

function canShareInBrowser() {
	return isMobileBrowser() && typeof navigator.share === 'function';
}

export function useLetterShare() {
	const client = useQueryClient();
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
			shareLink(getInvitationPath(inviteSlug));
		},
		onError: (error) => {
			if (getApiErrorStatus(error) === 401) {
				// 공개 홈의 초대장 발급도 만료된 회원 정보 대신 로그인 버튼을 보여준다.
				client.setQueryData(rollingPaperQueries.myInfo.queryKey, null);
				return;
			}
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

	const share = (giftToken?: string) => {
		if (isPending || isSharing || !isAppSessionReady) {
			return;
		}
		if (giftToken) {
			if (ensureGiftShareSupported()) {
				return shareLink(getGiftPath(giftToken), 'gift');
			}
			return;
		}
		if (prepared.current) {
			const slug = prepared.current;
			prepared.current = null;
			return shareLink(getInvitationPath(slug));
		}
		if (!canShareNatively() && !canShareInBrowser() && !navigator.clipboard?.writeText) {
			toast.error(copyErrorMessage);
			return;
		}
		createInvite();
	};

	const shareReceivedLetter = (senderName: string, rollingPaperId?: number) => {
		if (isSharing || !isAppSessionReady) {
			return;
		}
		// 중복 전송으로 처리된 경우 응답에 편지 ID가 없어 받은 목록으로 안내한다.
		const path = rollingPaperId === undefined ? '/me' : `/me?rollingPaperId=${rollingPaperId}`;
		return shareLink(path, 'received', getLetterMessage(senderName));
	};

	const shareLink = async (
		path: string,
		kind: 'gift' | 'received' | 'invite' = 'invite',
		message?: string,
	) => {
		const copyFailure =
			kind === 'received' ? '링크를 복사하지 못했어요. 다시 시도해 주세요.' : copyErrorMessage;
		const native = canShareNatively();
		const canShare = canShareInBrowser();
		const canCopy = typeof navigator.clipboard?.writeText === 'function';

		setIsSharing(true);

		try {
			const linkUrl = new URL(path, window.location.origin);
			if (native || canShare) {
				try {
					const shareUrl = native ? linkUrl : withRollingPaperAcquisition(linkUrl, 'webShare');
					if (native) {
						await shareText(withMessage(shareUrl.href, message));
					} else {
						await navigator.share(
							message ? { text: withMessage(shareUrl.href, message) } : { url: shareUrl.href },
						);
					}
					return;
				} catch (error) {
					// 공유 취소 시 클립보드 복사로 이어지지 않도록 종료
					if (error instanceof DOMException && error.name === 'AbortError') {
						return;
					}
					if (kind === 'gift') {
						toast.info('공유창을 열지 못했어요. 다시 공유하기를 눌러 주세요.');
						return;
					}
				}
			}

			if (!canCopy) {
				toast.error(copyFailure);
				return;
			}

			const url = withRollingPaperAcquisition(linkUrl, 'copyLink').href;
			try {
				await navigator.clipboard.writeText(withMessage(url, message));
				toast.success('링크를 복사했어요');
			} catch {
				toast.error(copyFailure);
			}
		} catch {
			toast.error(
				kind === 'received'
					? '링크를 공유하지 못했어요. 다시 시도해 주세요.'
					: '초대장 링크를 만들지 못했어요. 다시 시도해 주세요.',
			);
		} finally {
			setIsSharing(false);
		}
	};

	return {
		share,
		shareReceivedLetter,
		ensureGiftShareSupported,
		isSharing: isPending || isSharing,
		isAppSessionReady,
	};
}
