import { isGiftToken } from './invitation';

const waitingGiftKey = 'rolling-paper:waiting-gift';

export function getWaitingToken() {
	const token: unknown = history.state?.giftWaiting;
	return typeof token === 'string' && isGiftToken(token) ? token : null;
}

// 카카오 로그인을 거치면 새 방문 기록이 만들어져 확인 대기 중인 초대장이 사라진다.
export function saveWaitingGiftForLogin() {
	const token = window.location.pathname === '/invite/write' ? getWaitingToken() : null;
	if (token) {
		sessionStorage.setItem(waitingGiftKey, token);
	} else {
		sessionStorage.removeItem(waitingGiftKey);
	}
}

export function restoreWaitingGift() {
	try {
		const token = sessionStorage.getItem(waitingGiftKey);
		sessionStorage.removeItem(waitingGiftKey);
		if (token && isGiftToken(token) && !getWaitingToken() && !history.state?.giftFinished) {
			// 확인 버튼이 뒤로가기로 동작하므로 작성 화면 위에 대기 기록을 다시 쌓는다.
			history.pushState({ giftWaiting: token }, '');
		}
	} catch {
		// 저장소를 사용할 수 없는 브라우저에서는 기존 방문 기록만 사용한다.
	}
}
