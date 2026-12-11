import { type NextRequest, NextResponse } from 'next/server';

import { copyRollingPaperAcquisition } from '@/shared/analytics/acquisition';
import { rollingPaperService } from '@/shared/api/rolling-paper/service';

// 이벤트 기간이 아닐 때에는 홈 이외에 다른 경로의 접근을 middleware를 통해 막음
export async function middleware(request: NextRequest) {
	const event = await rollingPaperService.event().catch(() => null);

	if (event?.status === 'BEFORE') {
		const destination = new URL('/', request.url);
		copyRollingPaperAcquisition(request.nextUrl.searchParams, destination.searchParams);
		return NextResponse.redirect(destination);
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		'/members/:path*',
		'/me',
		'/me/reply/:path*',
		'/mypage',
		'/invite/:slug',
		'/invite/:slug/rolling-papers/:path*',
		'/signup/complete',
	],
};
