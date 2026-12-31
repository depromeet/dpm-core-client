import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';

import { rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Button } from '@/shared/components/ui';
import { getInvitationRollingPapersPath, InvitationShareTrigger } from '@/shared/invitation';
import { getSignupInvitationSlug } from '@/shared/rolling-paper';

interface InvitationLinkProps {
	slug: string;
}

export function SignupCompleteFooter() {
	const slug = getSignupInvitationSlug();
	if (slug) {
		return <InvitationLink slug={slug} />;
	}

	return (
		<InvitationShareTrigger>
			<Button type="button" variant="gradient">
				초대장 보내기
			</Button>
		</InvitationShareTrigger>
	);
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
