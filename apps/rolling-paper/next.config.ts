import type { NextConfig } from 'next';
import { HTML_LIMITED_BOT_UA_RE } from 'next/dist/shared/lib/router/utils/html-bots';

const nextConfig: NextConfig = {
	async headers() {
		return [
			{
				source: '/:path*',
				missing: [{ type: 'host', value: 'rolling-paper\\.depromeet\\.com' }],
				headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
			},
			{
				// 영상 교체 시 업로드 날짜를 반영하고, 같은 날 다시 교체하면 번호를 붙여 캐시 URL을 갱신함.
				source:
					'/mailbox-:width([0-9]+)-:codec(hevc|vp9)-:version([0-9]{6}(?:-[0-9]+)?).:ext(mp4|webm)',
				headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
			},
		];
	},
	htmlLimitedBots: new RegExp(`${HTML_LIMITED_BOT_UA_RE.source}|kakaotalk-scrap`, 'i'),
};

export default nextConfig;
