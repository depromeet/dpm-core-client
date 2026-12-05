const signupSourceKey = 'rolling-paper:signup-source';

export type SignupSource = 'home' | 'invite';

export function getSignupSource(): SignupSource | null {
	try {
		return sessionStorage.getItem(signupSourceKey) === 'invite' ? 'invite' : 'home';
	} catch {
		return 'home';
	}
}

export function saveSignupSource(source: SignupSource) {
	try {
		sessionStorage.setItem(signupSourceKey, source);
	} catch {
		return;
	}
}
