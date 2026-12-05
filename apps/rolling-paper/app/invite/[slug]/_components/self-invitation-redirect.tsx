'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from '@depromeet/dpm-system';

export function SelfInvitationRedirect() {
	const router = useRouter();

	useEffect(() => {
		toast.success('내 초대장이에요. 친구에게 보내보세요', {
			id: 'self-invitation',
			position: 'bottom-center',
		});
		router.replace('/me');
	}, [router]);

	return null;
}
