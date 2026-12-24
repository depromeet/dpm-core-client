const giftPrefix = '/gift/';

export const invitationImageSize = { width: 1200, height: 630 };
export const invitationDescription = '올해가 가기 전, 서로에게 따뜻한 한마디를 남겨요';

export function getInvitationPath(slug: string) {
	return `/invite/${encodeURIComponent(slug)}`;
}

export function getInvitationImagePath(slug: string) {
	return `${getInvitationPath(slug)}/image`;
}

export function getInvitationRollingPapersPath(slug: string) {
	return `${getInvitationPath(slug)}/rolling-papers`;
}

export function getInvitationTitle(name: string | null) {
	return name ? `${name}님의 롤링페이퍼` : '롤링페이퍼 초대장';
}

export function isGiftToken(token: string) {
	return /^[a-z0-9]{16}$/.test(token);
}

export function getGiftPath(token: string) {
	return `${giftPrefix}${encodeURIComponent(token)}`;
}

export function getGiftImagePath(token: string) {
	return `${getGiftPath(token)}/image`;
}

export function getGiftTokenFromPath(path: string) {
	if (!path.startsWith(giftPrefix)) {
		return null;
	}
	const token = path.slice(giftPrefix.length);
	return isGiftToken(token) ? token : null;
}
