import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import { rollingPaperMutations, rollingPaperQueries } from '@/shared/api/rolling-paper';
import { ChevronLeft } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';

export const inviteFlySrc = '/animations/invite-fly.avif';

interface GiftWaitingProps {
	token: string;
	isSharing: boolean;
	onShare: () => void;
}

export function GiftWaiting({ token, isSharing, onShare }: GiftWaitingProps) {
	const phase = useRef<'waiting' | 'confirming' | 'finished'>('waiting');

	const router = useRouter();
	const client = useQueryClient();
	const { mutate: confirm, isPending } = useMutation({
		...rollingPaperMutations.confirmGift,
		onSuccess: async () => {
			await Promise.all([
				client.invalidateQueries({
					queryKey: rollingPaperQueries.sent.queryKey,
					refetchType: 'none',
				}),
				client.invalidateQueries({
					queryKey: rollingPaperQueries.myInfo.queryKey,
					refetchType: 'none',
				}),
			]);
			if (phase.current !== 'confirming') {
				return;
			}
			phase.current = 'finished';
			// 앞으로가기로 이미 확인한 링크를 다시 공유할 수 없도록 토큰을 제거함
			history.replaceState({ giftFinished: true }, '');
			history.back();
		},
		onError: (error) => {
			if (phase.current !== 'confirming') {
				return;
			}
			phase.current = 'waiting';
			if (getApiErrorStatus(error) !== 401) {
				toast.error('확인하지 못했어요. 다시 시도해 주세요.');
			}
		},
	});
	const disabled = isPending || isSharing;

	useEffect(() => {
		function handleBack() {
			if (phase.current === 'finished') {
				router.replace('/me?tab=sent');
				return;
			}
			// 확인 중 연속 뒤로가기로 작성 화면을 벗어나거나 실패 시 링크를 잃지 않도록 기록을 복구함
			history.pushState({ giftWaiting: token }, '');
			if (phase.current === 'confirming') {
				return;
			}
			phase.current = 'confirming';
			confirm(token);
		}
		window.addEventListener('popstate', handleBack);
		return () => {
			phase.current = 'waiting';
			window.removeEventListener('popstate', handleBack);
		};
	}, [confirm, router, token]);

	return (
		<div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
			<AppLayout.Header
				leftAddon={
					<button
						type="button"
						onClick={() => history.back()}
						disabled={disabled}
						aria-label="뒤로가기"
						className="flex min-h-11 min-w-11 items-center"
					>
						<ChevronLeft aria-hidden="true" />
					</button>
				}
			/>
			<div className="flex flex-1 flex-col items-center justify-center text-center">
				<picture className="pointer-events-none aspect-square w-full max-w-[min(375px,43dvh)]">
					<source
						media="(prefers-reduced-motion: reduce)"
						srcSet="/animations/invite-fly-fallback.png"
					/>
					<source type="image/avif" srcSet={inviteFlySrc} />
					<Image
						unoptimized
						src="/animations/invite-fly.webp"
						width={375}
						height={375}
						loading="eager"
						alt=""
						className="size-full"
					/>
				</picture>
				<h1 className="text-2xl/8 font-bold">
					친구가 가입하면
					<br />
					바로 읽을 수 있어요
				</h1>
				<p className="mt-3 text-sm/5 font-medium">
					전달한 링크로 친구가 가입하면,
					<br />
					눈오리가 롤링페이퍼를 전달해줘요
				</p>
			</div>
			<div className="flex flex-col px-4 pt-5 pb-[calc(1.25rem+var(--spacing-safe-area-bottom))]">
				<Button variant="gradient" disabled={disabled} onClick={() => history.back()}>
					확인했어요
				</Button>
				<button
					type="button"
					className="text-rp-label-night-accent min-h-10 text-sm font-semibold"
					disabled={disabled}
					onClick={onShare}
				>
					다시 공유하기
				</button>
			</div>
		</div>
	);
}
