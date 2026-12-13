import { readdirSync, unlinkSync } from 'node:fs';
import type { NextConfig } from 'next';
import { HTML_LIMITED_BOT_UA_RE } from 'next/dist/shared/lib/router/utils/html-bots';
import { withSentryConfig } from '@sentry/nextjs/config';

const clientAssets = '.next/static';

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

export default process.env.VERCEL_ENV === 'production' && process.env.SENTRY_AUTH_TOKEN
	? withSentryConfig(nextConfig, {
			org: 'a3ba812c4379',
			project: 'dpm-rolling-paper',
			telemetry: false,
			tunnelRoute: false,
			suppressOnRouterTransitionStartWarning: true,
			release: {
				name: process.env.VERCEL_GIT_COMMIT_SHA,
				create: false,
				finalize: false,
				setCommits: false,
				deploy: false,
			},
			sourcemaps: {
				assets: [clientAssets],
				delete: true,
			},
			errorHandler(error) {
				// 업로드 오류를 던지면 SDK의 소스맵 삭제 단계가 실행되지 않는다.
				for (const file of readdirSync(clientAssets, { recursive: true, encoding: 'utf8' })) {
					if (file.endsWith('.map')) {
						unlinkSync(`${clientAssets}/${file}`);
					}
				}
				throw error;
			},
		})
	: nextConfig;
