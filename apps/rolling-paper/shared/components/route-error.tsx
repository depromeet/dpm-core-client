'use client';

import { type ReactNode } from 'react';
import { Txt } from '@depromeet/dpm-system';

import { AppLayout, AppLayoutContent } from '@/shared/layout';

import { ErrorNotice } from './error-notice';
import { Snowfall } from './snowfall';
import { Button } from './ui';

interface RouteErrorProps {
	title?: string;
	description?: string;
	action?: ReactNode;
	onRetry?: () => void;
}

export function RouteError({
	title = '페이지를 불러오지 못했어요',
	description,
	action,
	onRetry = () => window.location.reload(),
}: RouteErrorProps) {
	return (
		<AppLayout
			aria-labelledby="page-fallback-title"
			className="bg-rp-night-950 text-rp-label-kv fixed inset-0 isolate overflow-y-auto bg-(image:--background-image-rp-night)"
		>
			<Snowfall />
			<AppLayoutContent>
				<ErrorNotice
					title={title}
					description={description}
					titleId="page-fallback-title"
					className="pt-[max(var(--spacing-safe-area-top),50dvh-12.875rem)]"
				/>
				<AppLayout.Footer className="gap-0 bg-(image:--background-image-rp-footer-night) pt-5">
					{action ?? (
						<Button type="button" variant="gradient" onClick={onRetry}>
							다시 시도
						</Button>
					)}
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
