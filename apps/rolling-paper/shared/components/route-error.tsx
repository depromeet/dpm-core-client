'use client';

import Image from 'next/image';
import { Txt } from '@depromeet/dpm-system';

import errorSnowman from '@/public/error-snowman.webp';
import { AppLayout, AppLayoutContent } from '@/shared/layout';

import { Snowfall } from './snowfall';
import { Button } from './ui';

interface RouteErrorProps {
	onRetry?: () => void;
}

export function RouteError({ onRetry = () => window.location.reload() }: RouteErrorProps) {
	return (
		<AppLayout
			aria-labelledby="page-fallback-title"
			className="bg-rp-night-950 text-rp-label-kv fixed inset-0 isolate overflow-y-auto bg-(image:--background-image-rp-night)"
		>
			<Snowfall />
			<AppLayoutContent>
				<div className="flex flex-col items-center gap-5 px-4 pt-[max(var(--spacing-safe-area-top),50dvh-12.875rem)] pb-5 text-center">
					<Image src={errorSnowman} alt="" width={200} height={200} unoptimized />
					<div className="flex flex-col gap-3 break-keep">
						<Txt as="h1" variant="headline1" weight="bold" id="page-fallback-title">
							페이지를 불러오지 못했어요
						</Txt>
						<Txt as="p" variant="body2" weight="medium">
							잠시 후 다시 시도해주세요
						</Txt>
					</div>
				</div>
				<AppLayout.Footer className="gap-0 bg-(image:--background-image-rp-footer-night) pt-5">
					<Button type="button" variant="gradient" onClick={onRetry}>
						다시 시도
					</Button>
					<a
						href="/"
						className="text-rp-label-night-accent flex min-h-10 items-center justify-center"
					>
						<Txt as="span" variant="body2" weight="semibold">
							롤링페이퍼 홈으로
						</Txt>
					</a>
				</AppLayout.Footer>
			</AppLayoutContent>
		</AppLayout>
	);
}
