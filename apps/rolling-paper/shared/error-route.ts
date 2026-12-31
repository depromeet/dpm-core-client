export const errorScreens = new Map([
	['/', '홈'],
	['/members', '디퍼 찾기'],
	['/members/[memberId]', '롤링페이퍼 목록'],
	['/members/[memberId]/write', '편지 작성'],
	['/me', '내 롤링페이퍼'],
	['/me/reply/[rollingPaperId]', '답장 작성'],
	['/invite/write', '편지 작성'],
	['/gift/[token]', '동봉 초대장'],
	['/invite/[slug]', '초대장'],
	['/invite/[slug]/rolling-papers', '롤링페이퍼 목록'],
	['/invite/[slug]/rolling-papers/write', '편지 작성'],
	['/signup/complete', '가입 완료'],
	['/mypage', '마이페이지'],
	['/redirect', '로그인 처리'],
]);

export function getErrorRoute(pathname: string) {
	const normalized = pathname.replace(/\/+$/, '') || '/';
	if (errorScreens.has(normalized)) {
		return normalized;
	}
	const route = normalized
		.replace(/^\/gift\/[^/]+/, '/gift/[token]')
		.replace(/^\/invite\/[^/]+/, '/invite/[slug]')
		.replace(/^\/members\/[^/]+/, '/members/[memberId]')
		.replace(/^\/me\/reply\/[^/]+/, '/me/reply/[rollingPaperId]');

	return errorScreens.has(route) ? route : undefined;
}
