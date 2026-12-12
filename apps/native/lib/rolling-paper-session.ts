interface RollingPaperSession {
	accessToken: string;
	refreshToken: string;
}

let rollingPaperSession: RollingPaperSession | null = null;

export function getRollingPaperUrl() {
	const value = process.env.EXPO_PUBLIC_ROLLING_PAPER_URL;
	if (!value) {
		return null;
	}

	try {
		return new URL(value);
	} catch {
		return null;
	}
}

const TOKEN_MAX_LENGTH = 4096;
const isValidToken = (token: unknown) =>
	typeof token === 'string' && token.length <= TOKEN_MAX_LENGTH && /^\S+$/.test(token);

export function getRollingPaperInboxUrl(baseUrl: URL) {
	const inboxUrl = new URL('/me', baseUrl);
	inboxUrl.searchParams.set('entry', 'my-page');
	return inboxUrl;
}

export function setRollingPaperSession(session: RollingPaperSession) {
	if (!isValidToken(session?.accessToken) || !isValidToken(session?.refreshToken)) {
		throw new Error('롤링페이퍼 세션이 유효하지 않아요.');
	}

	rollingPaperSession = session;
}

export function isCurrentRollingPaperSession(session: RollingPaperSession | null) {
	return (
		session !== null &&
		rollingPaperSession?.accessToken === session.accessToken &&
		rollingPaperSession.refreshToken === session.refreshToken
	);
}

export function getRollingPaperSession() {
	return rollingPaperSession;
}
