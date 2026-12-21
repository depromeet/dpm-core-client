import { toast } from '@depromeet/dpm-system';

import { env } from '../config';
import { getGiftTokenFromPath } from '../invitation/paths';
import { saveSignupSource } from '../rolling-paper';

const returnPathKey = 'rolling-paper:kakao-return-path';

// 로그인 후 복귀할 수 있는 보호 경로만 허용한다.
function getAuthReturnPath(path: string | null) {
	if (!path?.startsWith('/') || path.startsWith('//')) {
		return null;
	}
	const url = new URL(path, window.location.origin);
	const isProtected = /^\/(?:me(?:\/reply\/\d+)?|members(?:\/\d+(?:\/write)?)?|mypage)$/.test(
		url.pathname,
	);
	return url.origin === window.location.origin && isProtected ? url.pathname + url.search : null;
}

export function startKakaoLogin(invitationPath?: string) {
	try {
		const currentPath = window.location.pathname + window.location.search;
		sessionStorage.setItem(returnPathKey, invitationPath ?? getAuthReturnPath(currentPath) ?? '/');
	} catch {
		toast.error('카카오 로그인을 시작하지 못했어요. 다시 시도해 주세요.');
		return;
	}

	saveSignupSource(invitationPath);

	const loginUrl = new URL('/login/kakao', env.NEXT_PUBLIC_API_BASE_URL);
	loginUrl.searchParams.set('client', 'rolling-paper');
	window.location.assign(loginUrl.href);
}

export function consumeKakaoLoginReturnPath() {
	try {
		const path = sessionStorage.getItem(returnPathKey);
		sessionStorage.removeItem(returnPathKey);

		const protectedPath = getAuthReturnPath(path);
		if (protectedPath) {
			return protectedPath;
		}

		if (path === '/' || (path && getGiftTokenFromPath(path))) {
			return path;
		}

		if (path?.startsWith('/invite/')) {
			const url = new URL(path, window.location.origin);
			if (url.pathname.startsWith('/invite/')) {
				return `${url.pathname}${url.search}`;
			}
		}
	} catch {
		return null;
	}

	return null;
}
