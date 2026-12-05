'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { Button } from '@/shared/components/ui';
import { AppLayout } from '@/shared/layout';

interface RecipientHeaderProps {
	name: string;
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
			<AppLayout.Header.Title className="max-w-[calc(100%-6rem)] truncate">
				{name}님의 롤링페이퍼
			</AppLayout.Header.Title>
		</AppLayout.Header>
	);
}

interface RecipientFooterProps extends RecipientHeaderProps {
	memberId: string;
}

export function RecipientFooter({ memberId, name, isReply }: RecipientFooterProps) {
	return (
		<AppLayout.Footer className="bg-rp-footer-night pt-5">
			<Button asChild variant="gradient" className="w-full">
				<Link href={`/members/${memberId}/write${isReply ? '?from=me' : ''}`}>
					{name}님에게 롤링페이퍼 쓰기
				</Link>
			</Button>
		</AppLayout.Footer>
	);
}
