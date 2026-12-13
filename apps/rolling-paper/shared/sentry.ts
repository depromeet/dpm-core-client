import { env } from './config';

const isProduction = env.NODE_ENV === 'production' && env.NEXT_PUBLIC_VERCEL_ENV === 'production';

export const sentryDsn = isProduction ? env.NEXT_PUBLIC_SENTRY_DSN : undefined;
