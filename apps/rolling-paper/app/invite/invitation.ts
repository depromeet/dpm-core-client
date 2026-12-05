export const invitationImageSize = { width: 1200, height: 630 };

export function getInvitationName(value: string | string[] | null | undefined) {
	if (typeof value !== 'string') {
		return null;
	}

	const name = value.trim().replace(/\s+/g, ' ');

	return name && Array.from(name).length <= 30 ? name : null;
}

export function getInvitationPath(invitationId: string, name: string | null) {
	return withInvitationName(`/invite/${encodeURIComponent(invitationId)}`, name);
}

export function getInvitationImagePath(invitationId: string, name: string | null) {
	return withInvitationName(`/invite/${encodeURIComponent(invitationId)}/image`, name);
}

export function getInvitationTitle(name: string | null) {
	return name ? `${name}님의 롤링페이퍼` : '롤링페이퍼 초대장';
}

function withInvitationName(path: string, name: string | null) {
	return name ? `${path}?${new URLSearchParams({ name })}` : path;
}
