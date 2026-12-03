'use client';

import { Header } from '@/shared/components';

import styles from './recipient-header.module.css';

interface RecipientHeaderProps {
	name: string;
}

export function RecipientHeader({ name }: RecipientHeaderProps) {
	return (
		<Header
			className={styles.header}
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
	);
}
