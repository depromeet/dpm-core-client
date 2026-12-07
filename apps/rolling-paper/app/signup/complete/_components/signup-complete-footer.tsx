'use client';

import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';

import { Button } from '@/shared/components/ui';
import { useHasMounted } from '@/shared/hooks';
import { InvitationShareBottomSheet } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { getSignupSource, MemberRouteFrom } from '@/shared/rolling-paper';

const mockInvitationOwner = { id: 1, name: '김나래' };

export function SignupCompleteFooter() {
	const hasMounted = useHasMounted();

	if (!hasMounted) {
		return null;
	}

	const invitationOwner = getSignupSource() === 'invite' ? mockInvitationOwner : null;

	return (
		<AppLayout.Footer className="gap-0 pt-5 [--rp-wide-background-image:var(--background-image-rp-footer-night)]">
			<>
				{invitationOwner ? (
					<Button asChild variant="gradient">
						<Link href={`/members/${invitationOwner.id}/write?from=${MemberRouteFrom.Invite}`}>
							{invitationOwner.name}님에게 롤링페이퍼 쓰기
						</Link>
					</Button>
				) : (
					<InvitationShareBottomSheet>
						<Button type="button" variant="gradient">
							초대장 보내기
						</Button>
					</InvitationShareBottomSheet>
				)}

				<Link
					href="/"
					className="text-rp-label-night-accent flex min-h-10 items-center justify-center"
				>
					<Txt as="span" variant="body2" weight="semibold">
						롤링페이퍼 홈으로
					</Txt>
				</Link>
			</>
		</AppLayout.Footer>
	);
}
