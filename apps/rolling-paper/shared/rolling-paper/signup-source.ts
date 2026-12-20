import { getGiftTokenFromPath } from '../invitation/paths';

const signupSourceKey = 'rolling-paper:signup-source';

export function getSignupInvitationSlug() {
	try {
		const path = sessionStorage.getItem(signupSourceKey);
		const slug = path?.match(/^\/invite\/([^/?#\\]+)$/)?.[1];
		return slug ? decodeURIComponent(slug) : null;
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

export function getSignupGiftToken() {
	try {
		return getGiftTokenFromPath(sessionStorage.getItem(signupSourceKey) ?? '');
	} catch {
		return null;
	}
}
