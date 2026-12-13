'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button, Skeleton } from '@/shared/components/ui';
import { CLARITY_ACTION_ID } from '@/shared/constants/clarity';
import { AppLayout } from '@/shared/layout';
import { useClarity } from '@/shared/providers/clarity';

import { useRecipientWriteHref } from './recipient-write-href';

interface RecipientHeaderProps {
	name?: string;
	backHref: string;
}

export function RecipientHeader({ name, backHref }: RecipientHeaderProps) {
	const router = useRouter();

	return (
		<AppLayout.Header
			className="bg-rp-night-950"
			leftAddon={
				<AppLayout.Header.Back
					className="text-rp-label-night-assistive"
					onBack={() => router.replace(backHref, { scroll: backHref !== '/members' })}
					aria-label="뒤로가기"
				/>
			}
		>
			{name === undefined ? (
				<Skeleton
					aria-hidden="true"
					className="bg-rp-sora-muted/25 absolute top-1/2 left-1/2 h-4 w-32 -translate-x-1/2 -translate-y-1/2 rounded"
				/>
			) : (
				<AppLayout.Header.Title className="max-w-[calc(100%-6rem)] truncate">
					{name}님의 롤링페이퍼
				</AppLayout.Header.Title>
			)}
		</AppLayout.Header>
	);
}

interface RecipientFooterProps {
	name: string;
}

export function RecipientFooter({ name }: RecipientFooterProps) {
	const writeHref = useRecipientWriteHref();
	const { track } = useClarity();

	return (
		<AppLayout.Footer className="bg-(image:--background-image-rp-footer-night) pt-5">
			<Button asChild variant="gradient" className="w-full">
				<Link href={writeHref} onClick={() => track(CLARITY_ACTION_ID.RP_PROFILE.WRITE_CLICK)}>
					{name}님에게 롤링페이퍼 쓰기
				</Link>
			</Button>
		</AppLayout.Footer>
	);
}
