import Image from 'next/image';
import Link from 'next/link';
import { Avatar, Button, Separator, Txt } from '@depromeet/dpm-system';

import avatarRibbon from '@/public/depromeet/avatar-ribbon.webp';
import type { RecipientsResponse } from '@/shared/api/rolling-paper';
import { Asterisk, CircleAlert } from '@/shared/components/icons';
import { Skeleton } from '@/shared/components/ui';
import { cn, formatTeam } from '@/shared/utils';

const resultsBackground =
	'rp-wide-background [--rp-wide-background-color:var(--color-background-subtle)]';
const resultsList = 'flex flex-1 flex-col gap-2.5 p-5';
const memberCard = 'flex items-center gap-3 rounded-xl bg-background-normal px-4 py-3.5';
const skeletonRows = [1, 2, 3, 4, 5, 6];

interface MemberResultsProps {
	members: RecipientsResponse['recipients'];
}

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
		<ul className={cn(resultsBackground, resultsList)}>
			{members.map(({ memberId, name, teamNumber, part }) => (
				<li key={memberId}>
					<Link
						href={`/members/${memberId}`}
						className={cn(
							memberCard,
							'focus-visible:outline-2 focus-visible:outline-primary-normal',
						)}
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
								<span>{formatTeam(teamNumber)}</span>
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

export function MemberResultsSkeleton() {
	return (
		<output className={cn(resultsBackground, 'flex flex-1 flex-col')}>
			<span className="sr-only">디퍼 목록을 불러오는 중이에요</span>
			<ul aria-hidden="true" className={resultsList}>
				{skeletonRows.map((row) => (
					<li key={row} className={memberCard}>
						<Skeleton className="size-11 shrink-0 rounded-full bg-background-strong" />
						<div className="flex flex-col gap-2">
							<Skeleton className="h-4 w-20 rounded-sm bg-background-strong" />
							<Skeleton className="h-3 w-28 rounded-sm bg-background-strong" />
						</div>
					</li>
				))}
			</ul>
		</output>
	);
}

interface MemberResultsErrorProps {
	onRetry: () => void;
}

export function MemberResultsError({ onRetry }: MemberResultsErrorProps) {
	return (
		<div
			className={cn(
				resultsBackground,
				'flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center',
			)}
		>
			<output className="flex flex-col items-center gap-2">
				<CircleAlert aria-hidden="true" className="text-icon-assistive size-6" />
				<Txt variant="body1" weight="medium" className="text-label-assistive">
					디퍼 목록을 불러오지 못했어요
				</Txt>
			</output>
			<Button type="button" variant="secondary" onClick={onRetry}>
				다시 시도
			</Button>
		</div>
	);
}
