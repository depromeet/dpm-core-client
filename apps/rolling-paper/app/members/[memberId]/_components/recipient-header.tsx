'use client';

import { Header } from '@/shared/components';
import { cn } from '@/shared/utils';
import { useAppConfig } from '@/shared/webview';

import styles from './recipient-header.module.css';

interface RecipientHeaderProps {
	name: string;
}

export function RecipientHeader({ name }: RecipientHeaderProps) {
	const { isApp } = useAppConfig();

	return (
		<div className={cn(styles.header, isApp && 'pt-safe-area-top')}>
			<Header
				leftAddon={
					<Header.Back
						className="text-rp-label-night-assistive"
						fallback="/members"
						aria-label="뒤로가기"
						type="button"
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
