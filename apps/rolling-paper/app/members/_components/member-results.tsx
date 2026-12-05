import Image from 'next/image';
import Link from 'next/link';
import { Avatar, Separator, Txt } from '@depromeet/dpm-system';

import avatarRibbon from '@/public/depromeet/avatar-ribbon.webp';
import { Asterisk } from '@/shared/components/icons';
import { cn } from '@/shared/utils';

import type { Member } from '../_data/member';

interface MemberResultsProps {
	members: Member[];
}

const resultsBackground =
	'rp-wide-background [--rp-wide-background-color:var(--color-background-subtle)]';

export function MemberResults({ members }: MemberResultsProps) {
	if (members.length === 0) {
		return (
			<div
				className={cn(
					resultsBackground,
					'flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center',
				)}
			>
				<Asterisk className="text-icon-strong opacity-20" />
				<Txt variant="body1" weight="medium" className="text-label-assistive">
					조건에 맞는 멤버를 찾을 수 없어요
				</Txt>
			</div>
		);
	}

	return (
		<ul className={cn(resultsBackground, 'flex flex-1 flex-col gap-2.5 p-5')}>
			{members.map(({ id, name, team, part }) => (
				<li key={id}>
					<Link
						href={`/members/${id}`}
						className="flex items-center gap-3 rounded-xl bg-background-normal px-4 py-3.5 focus-visible:outline-2 focus-visible:outline-primary-normal"
					>
						<Avatar className="size-11 items-center justify-center bg-background-strong">
							<Image src={avatarRibbon} alt="" width={32} height={32} />
						</Avatar>
						<div className="flex min-w-0 flex-col gap-0.75">
							<Txt
								as="span"
								variant="body1"
								weight="bold"
								className="wrap-break-word text-label-normal"
							>
								{name}
							</Txt>
							<Txt
								as="span"
								variant="body2"
								weight="medium"
								className="flex flex-wrap items-center gap-1.5 leading-[1.33] text-label-assistive"
							>
								<span>{team}</span>
								<Separator asChild orientation="vertical" className="h-3.5 bg-line-subtle">
									<span />
								</Separator>
								<span>{part}</span>
							</Txt>
						</div>
					</Link>
				</li>
			))}
		</ul>
	);
}
