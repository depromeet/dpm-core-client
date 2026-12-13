'use client';

import Link from 'next/link';
import { Txt } from '@depromeet/dpm-system';
import { useQuery } from '@tanstack/react-query';

import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Button } from '@/shared/components/ui';
import { useHasMounted } from '@/shared/hooks';
import { getInvitationRollingPapersPath, InvitationShareTrigger } from '@/shared/invitation';
import { AppLayout } from '@/shared/layout';
import { getSignupInvitationSlug } from '@/shared/rolling-paper';

export function SignupCompleteFooter() {
	const hasMounted = useHasMounted();

	if (!hasMounted) {
		return null;
	}

	const invitationSlug = getSignupInvitationSlug();

	return (
		<AppLayout.Footer className="gap-0 bg-(image:--background-image-rp-footer-night) pt-5">
			<>
				{invitationSlug ? (
					<InvitationLink slug={invitationSlug} />
				) : (
					<InvitationShareTrigger>
						<Button type="button" variant="gradient">
							초대장 보내기
						</Button>
					</InvitationShareTrigger>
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

interface InvitationLinkProps {
	slug: string;
}

function InvitationLink({ slug }: InvitationLinkProps) {
	const { data } = useQuery({
		...rollingPaperQueries.invitationPreview(slug),
		throwOnError: false,
	});
	const name = data?.ownerName;

	return (
		<Button
			asChild
			variant="gradient"
			className="min-h-12 px-3 text-center wrap-break-word whitespace-normal"
		>
			<Link href={getInvitationRollingPapersPath(slug)}>
				{name ? `${name}님 롤링페이퍼 보러가기` : '롤링페이퍼 보러가기'}
			</Link>
		</Button>
	);
}
