import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';

import { mockMembers } from '../../_data/mock-members';
import { RecipientHeader } from './recipient-header';
import { RecipientLetters } from './recipient-letters';
import { RecipientProfile } from './recipient-profile';

interface RecipientPageProps {
	memberId: string;
	isReply: boolean;
}

export function RecipientPage({ memberId, isReply }: RecipientPageProps) {
	const member = mockMembers.find(({ id }) => String(id) === memberId);

	if (!member) {
		notFound();
	}

	return (
		<>
			<div className="pointer-events-none absolute inset-0 -z-1">
				<Snowfall />
			</div>
			<RecipientHeader name={member.name} isReply={isReply} />
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
				<div className="flex shrink-0 flex-col gap-6 px-4 pt-3">
					<RecipientProfile member={member} />
					<RecipientLetters name={member.name} memberId={memberId} />
				</div>
				<footer className="bg-rp-footer-night pointer-events-none sticky bottom-0 z-10 flex shrink-0 flex-col items-center px-4 pt-5 pb-[calc(1.25rem+max(1.25rem,var(--spacing-safe-area-bottom)))]">
					<Button
						asChild
						size="lg"
						variant="none"
						className="bg-rp-accent text-rp-label-on-sora pointer-events-auto w-full max-w-85.75"
					>
						<Link href={`/members/${memberId}/write${isReply ? '?from=me' : ''}`}>
							{member.name}님에게 롤링페이퍼 쓰기
						</Link>
					</Button>
				</footer>
			</div>
		</>
	);
}
