export const invitationImageSize = { width: 1200, height: 630 };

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
