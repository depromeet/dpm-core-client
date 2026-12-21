import { toast } from '@depromeet/dpm-system';

import { env } from '../config';
import { getGiftTokenFromPath } from '../invitation/paths';
import { saveWaitingGiftForLogin } from '../invitation/waiting-gift';
import { saveSignupSource } from '../rolling-paper';

const returnPathKey = 'rolling-paper:kakao-return-path';

const invitationPage = /^(\/invite\/[^/]+)\/rolling-papers(?:\/write)?$/;

// 세션에 저장된 경로도 로그인 결과를 처리할 때 다시 확인한다.
function getReturnPath(path: string | null) {
	if (!path?.startsWith('/') || path.startsWith('//')) {
		return null;
	}
	const url = new URL(path, window.location.origin);
	if (url.origin !== window.location.origin) {
		return null;
	}

	const { pathname } = url;
	const allowed =
		pathname === '/' ||
		pathname === '/mypage' ||
		pathname === '/signup/complete' ||
		/^\/me(?:\/reply\/\d+)?$/.test(pathname) ||
		/^\/members(?:\/\d+(?:\/write)?)?$/.test(pathname) ||
		/^\/invite\/[^/]+$/.test(pathname) ||
		invitationPage.test(pathname) ||
		getGiftTokenFromPath(pathname);
	return allowed ? pathname + url.search : null;
}

export function startKakaoLogin(invitationPath?: string) {
	try {
		const currentPath =
			window.location.pathname === '/' ? '/' : window.location.pathname + window.location.search;
		saveWaitingGiftForLogin();
		sessionStorage.setItem(returnPathKey, invitationPath ?? currentPath);
	} catch {
		toast.error('카카오 로그인을 시작하지 못했어요. 다시 시도해 주세요.');
		return;
	}

	// 가입 완료 화면에서 다시 로그인할 때는 처음 진입한 초대장이나 선물을 유지한다.
	if (window.location.pathname !== '/signup/complete') {
		const invitation = invitationPage.exec(window.location.pathname)?.[1];
		saveSignupSource(invitationPath ?? invitation);
	}

	const loginUrl = new URL('/login/kakao', env.NEXT_PUBLIC_API_BASE_URL);
	loginUrl.searchParams.set('client', 'rolling-paper');
	window.location.assign(loginUrl.href);
}

export function consumeKakaoLoginReturnPath() {
	try {
		const path = sessionStorage.getItem(returnPathKey);
		sessionStorage.removeItem(returnPathKey);

		return getReturnPath(path);
	} catch {
		return null;
	}
}
