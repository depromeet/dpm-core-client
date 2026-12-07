const signupSourceKey = 'rolling-paper:signup-source';

export function getSignupInvitationPath() {
	try {
		const path = sessionStorage.getItem(signupSourceKey);
		return path && /^\/invite\/[^/?#\\]+$/.test(path) ? path : null;
	} catch {
		return null;
	}
}

export function saveSignupSource(invitationPath?: string) {
	try {
		sessionStorage.setItem(signupSourceKey, invitationPath ?? 'home');
	} catch {
		return;
	}
}
