import { notFound } from 'next/navigation';
import { Button } from '@depromeet/dpm-system';

import { Snowfall } from '@/shared/components';

import { mockMembers } from '../../_data/mock-members';
import { RecipientHeader } from './recipient-header';
import { RecipientLetters } from './recipient-letters';
import { RecipientProfile } from './recipient-profile';

interface RecipientPageProps {
	memberId: string;
}

export function RecipientPage({ memberId }: RecipientPageProps) {
	const member = mockMembers.find(({ id }) => String(id) === memberId);

	if (!member) {
		notFound();
	}

	return (
		<>
			<div className="pointer-events-none absolute inset-0 -z-1">
				<Snowfall />
			</div>
			<div className="mx-auto flex w-full max-w-[375px] flex-1 flex-col">
				<RecipientHeader name={member.name} />
				<div className="flex flex-1 flex-col gap-6 px-4 pt-3 pb-[max(2rem,var(--spacing-safe-area-bottom))]">
					<RecipientProfile member={member} />
					<RecipientLetters name={member.name} />
				</div>
			</div>
			<div className="sticky bottom-0 z-10">
				<footer className="bg-rp-footer-night pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pt-5 pb-[max(3.75rem,calc(1.25rem+var(--spacing-safe-area-bottom)))]">
					<Button
						type="button"
						size="lg"
						variant="none"
						disabled
						className="bg-rp-accent text-rp-label-on-sora w-full max-w-[343px] disabled:opacity-100"
					>
						{member.name}님에게 롤링페이퍼 쓰기
					</Button>
				</footer>
			</div>
		</>
	);
}
