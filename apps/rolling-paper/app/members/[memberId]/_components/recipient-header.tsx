'use client';

import { useRouter } from 'next/navigation';

import { Header } from '@/shared/components';
import { cn } from '@/shared/utils';
import { useAppConfig } from '@/shared/webview';

import styles from './recipient-header.module.css';

interface RecipientHeaderProps {
	name: string;
	isReply: boolean;
}

export function RecipientHeader({ name, isReply }: RecipientHeaderProps) {
	const { isApp } = useAppConfig();
	const router = useRouter();

	const listHref = isReply ? '/me' : '/members';

	return (
		<div className={cn(styles.header, isApp && 'pt-safe-area-top')}>
			<Header
				leftAddon={
					<Header.Back
						className="text-rp-label-night-assistive"
						onBack={() => router.replace(listHref)}
						aria-label="뒤로가기"
					/>
				}
			>
				<Header.Title className="max-w-[calc(100%-6rem)] truncate">
					{name}님의 롤링페이퍼
				</Header.Title>
			</Header>
		</div>
	);
}
