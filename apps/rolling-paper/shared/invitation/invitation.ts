const giftPrefix = '/gift/';

export const invitationImageSize = { width: 1200, height: 630 };
export const invitationShareMessage =
	'메리 크리스마스! 내 롤링페이퍼에 한 줄 남겨줘. 너도 만들면 나도 쓰러 갈게 ㅎㅎ';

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
