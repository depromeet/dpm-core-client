// NEXT_PUBLIC_* 값은 빌드 시 인라인되므로 process.env.XXX 형태로 정적으로 참조해야 한다.
function required(name: string, value: string | undefined): string {
	if (!value) {
		throw new Error(
			`환경변수 ${name}가 설정되지 않았습니다. .env.development 또는 .env.local을 확인해 주세요.`,
		);
	}
	return value;
}

export const env = {
	NEXT_PUBLIC_API_BASE_URL: required(
		'NEXT_PUBLIC_API_BASE_URL',
		process.env.NEXT_PUBLIC_API_BASE_URL,
	),
	NODE_ENV: process.env.NODE_ENV,
	VERCEL_ENV: process.env.VERCEL_ENV,
	NEXT_PUBLIC_VERCEL_ENV: process.env.NEXT_PUBLIC_VERCEL_ENV,
	NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
	SENTRY_EVENT_READ_TOKEN: process.env.SENTRY_EVENT_READ_TOKEN,
	DISCORD_WEBHOOK_URL: process.env.DISCORD_WEBHOOK_URL,
} as const;
