import { toast } from '@depromeet/dpm-system';

import { env } from '../config';
import { getGiftTokenFromPath } from '../invitation/paths';
import { saveSignupSource } from '../rolling-paper';

const returnPathKey = 'rolling-paper:kakao-return-path';

export function startKakaoLogin(invitationPath?: string) {
	try {
		sessionStorage.setItem(returnPathKey, invitationPath ?? '/');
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
