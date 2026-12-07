'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button, Skeleton } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';

interface RecipientHeaderProps {
	name?: string;
	isReply: boolean;
}

export function RecipientHeader({ name, isReply }: RecipientHeaderProps) {
	const router = useRouter();

	const listHref = isReply ? '/me' : '/members';

	return (
		<AppLayout.Header
			className="bg-rp-night-950"
			leftAddon={
				<AppLayout.Header.Back
					className="text-rp-label-night-assistive"
					onBack={() => router.replace(listHref)}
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
	writeHref: string;
}

export function RecipientFooter({ name, writeHref }: RecipientFooterProps) {
	return (
		<AppLayout.Footer className="pt-5 [--rp-wide-background-image:var(--background-image-rp-footer-night)]">
			<Button asChild variant="gradient" className="w-full">
				<Link href={writeHref}>{name}님에게 롤링페이퍼 쓰기</Link>
			</Button>
		</AppLayout.Footer>
	);
}
