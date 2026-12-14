'use client';

import {
	cloneElement,
	useState,
	type ButtonHTMLAttributes,
	type MouseEvent,
	type ReactElement,
} from 'react';
import { toast } from '@depromeet/dpm-system';
import { useMutation } from '@tanstack/react-query';

import { withRollingPaperAcquisition } from '@/shared/analytics/acquisition';
import { rollingPaperMutations } from '@/shared/api/rolling-paper';
import { getMobileOS } from '@/shared/utils/browser';
import {
	useAppConfig,
	useAppSessionReady,
	useBridgeStatus,
	useBridgeStore,
} from '@/shared/webview';

import { getInvitationPath, invitationShareMessage } from './invitation';

const copyErrorMessage = '초대장 링크를 복사하지 못했어요. 다시 시도해 주세요.';

interface InvitationShareTriggerProps {
	children: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
}

export function InvitationShareTrigger({ children }: InvitationShareTriggerProps) {
	const { isApp, platform } = useAppConfig();
	const { isWebViewBridgeAvailable, isNativeMethodAvailable } = useBridgeStatus();
	const shareText = useBridgeStore((bridge) => bridge.shareText);
	const isAppSessionReady = useAppSessionReady();
	const { mutateAsync: createInvite } = useMutation(rollingPaperMutations.createInvite);
	const [isSharing, setIsSharing] = useState(false);
	const [preparedInviteSlug, setPreparedInviteSlug] = useState<string>();

	const handleShare = async (event: MouseEvent<HTMLButtonElement>) => {
		children.props.onClick?.(event);
		if (event.defaultPrevented || isSharing || !isAppSessionReady) {
			return;
		}

		const isDesktopModeIPad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
		const isMobile = getMobileOS(navigator.userAgent) !== null || isDesktopModeIPad;
		const canShareNatively =
			isApp &&
			platform === 'android' &&
			isWebViewBridgeAvailable &&
			isNativeMethodAvailable('shareText');
		const canShare = isMobile && typeof navigator.share === 'function';
		const canCopy = typeof navigator.clipboard?.writeText === 'function';

		if (!canShareNatively && !canShare && !canCopy) {
			toast.error(copyErrorMessage);
			return;
		}

		setIsSharing(true);

		try {
			let inviteSlug = preparedInviteSlug;
			setPreparedInviteSlug(undefined);

			if (!inviteSlug) {
				({ inviteSlug } = await createInvite());
				// 첫 발급이 늦어 클릭 유효 시간이 끝나면 다음 클릭에서 준비된 링크를 사용함
				if (!canShareNatively && navigator.userActivation?.isActive === false) {
					setPreparedInviteSlug(inviteSlug);
					toast.info('초대장 링크가 준비됐어요. 버튼을 다시 눌러 주세요.');
					return;
				}
			}

			const invitationUrl = new URL(getInvitationPath(inviteSlug), window.location.origin);

			if (canShareNatively || canShare) {
				try {
					const shareUrl = canShareNatively
						? invitationUrl
						: withRollingPaperAcquisition(invitationUrl, 'webShare');
					const text = `${invitationShareMessage}\n${shareUrl.href}`;
					if (canShareNatively) {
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
				}
			}

			if (!canCopy) {
				toast.error(copyErrorMessage);
				return;
			}

			const url = withRollingPaperAcquisition(invitationUrl, 'copyLink').href;
			try {
				await navigator.clipboard.writeText(`${invitationShareMessage}\n${url}`);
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

	return cloneElement(children, {
		disabled: children.props.disabled || isSharing || !isAppSessionReady,
		onClick: handleShare,
	});
}
