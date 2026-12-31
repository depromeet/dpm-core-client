import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { ChevronLeft } from '@/shared/components/icons';
import { Button } from '@/shared/components/ui';
import { useLetterShare } from '@/shared/invitation/use-letter-share';
import { AppLayout } from '@/shared/layout';
import { cn } from '@/shared/utils';

import styles from './send-complete.module.css';

export interface SendCompleteProps {
	gifSrc: string | null;
	recipientName: string;
	isRecipientDeeper: boolean;
	senderName: string;
	rollingPaperId?: number;
}

export function SendComplete({
	gifSrc,
	recipientName,
	isRecipientDeeper,
	senderName,
	rollingPaperId,
}: SendCompleteProps) {
	const router = useRouter();
	const { shareReceivedLetter, isSharing, isAppSessionReady } = useLetterShare();
	const openSentLetters = () => router.replace('/me?tab=sent');

	return (
		<div className="motion-safe:animate-in motion-safe:fade-in-0 relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto">
			<AppLayout.Header
				leftAddon={
					<button
						type="button"
						onClick={openSentLetters}
						aria-label="뒤로가기"
						className="flex min-h-11 min-w-11 items-center"
					>
						<ChevronLeft aria-hidden="true" />
					</button>
				}
			/>
			<div className="pointer-events-none relative flex min-h-60 flex-1 flex-col items-center justify-center gap-3 overflow-clip px-5 text-center">
				{gifSrc ? (
					<div className="absolute top-[calc(50%+2.5rem)] aspect-375/812 w-[min(90%,42dvh,21rem)] -translate-y-1/2">
						<Image src={gifSrc} alt="" fill unoptimized loading="eager" />
					</div>
				) : null}
				<h1 className={cn('relative text-2xl/8 font-bold', gifSrc && 'mt-36')}>전송 완료!</h1>
				<p className="relative text-sm/5 font-medium wrap-anywhere">
					롤링페이퍼를 성공적으로 전달했어요
					{isRecipientDeeper ? null : (
						<>
							<br />
							{recipientName}님에게 알려줄까요?
						</>
					)}
				</p>
			</div>
			<div className={cn('relative flex shrink-0 flex-col px-4 py-5', styles.actions)}>
				{isRecipientDeeper ? (
					<Button type="button" variant="gradient" onClick={openSentLetters}>
						내 롤링페이퍼로 돌아가기
					</Button>
				) : (
					<>
						<Button
							variant="gradient"
							disabled={isSharing || !isAppSessionReady}
							onClick={() => shareReceivedLetter(senderName, rollingPaperId)}
						>
							<span className="truncate">{recipientName}님에게 알려주기</span>
						</Button>
						<button
							type="button"
							className="text-rp-label-night-accent min-h-10 text-sm font-semibold"
							onClick={openSentLetters}
						>
							내 롤링페이퍼로 돌아가기
						</button>
					</>
				)}
			</div>
		</div>
	);
}
