'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from '@depromeet/dpm-system';

import { copyRollingPaperAcquisition } from '@/shared/analytics/acquisition';

import styles from './self-invitation-redirect.module.css';

export function SelfInvitationRedirect() {
	const router = useRouter();

	useEffect(() => {
		toast.info('내 초대장이에요. 친구에게 보내보세요', {
			id: 'self-invitation',
			position: 'bottom-center',
			className: styles.toast,
		});
		const destination = new URL('/me', window.location.origin);
		copyRollingPaperAcquisition(
			new URLSearchParams(window.location.search),
			destination.searchParams,
		);
		router.replace(`${destination.pathname}${destination.search}`);
	}, [router]);

	return null;
}
