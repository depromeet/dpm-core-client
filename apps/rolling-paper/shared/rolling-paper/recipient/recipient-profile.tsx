import Image from 'next/image';
import { Avatar, Separator, Txt } from '@depromeet/dpm-system';

import avatarRibbon from '@/public/depromeet/avatar-ribbon.webp';
import type { RollingPaperParticipant } from '@/shared/api/rolling-paper';
import { formatPart, formatTeam } from '@/shared/utils';

import { getProfileImage } from '../profile-image';

interface RecipientProfileProps {
	owner: RollingPaperParticipant;
	name: string;
}

export function RecipientProfile({ owner, name }: RecipientProfileProps) {
	const { isDeeper, cohort, teamNumber, part } = owner;

	return (
		<div className="bg-rp-navy flex items-center gap-3 rounded-xl p-4">
			{isDeeper ? (
				<Avatar className="bg-rp-night-950 size-15 shrink-0 items-center justify-center">
					<Image src={avatarRibbon} alt="" width={44} height={44} />
				</Avatar>
			) : (
				<Image
					src={getProfileImage(name, 'dark')}
					alt=""
					width={60}
					height={60}
					className="size-15 shrink-0"
				/>
			)}
			<div className="flex min-w-0 flex-col gap-1">
				<Txt variant="body1" weight="semibold" className="wrap-break-word">
					{name}
				</Txt>
				<Txt
					as="span"
					variant="body2"
					weight="medium"
					className="flex flex-wrap items-center gap-1.5 leading-[1.33]"
				>
					{cohort != null && (
						<>
							<span>{cohort}기</span>
							<Separator orientation="vertical" className="bg-rp-sora-muted h-3.5" />
						</>
					)}
					<span>{teamNumber == null ? '팀 미배정' : formatTeam(teamNumber)}</span>
					<Separator orientation="vertical" className="bg-rp-sora-muted h-3.5" />
					<span>{formatPart(part ?? null)}</span>
				</Txt>
			</div>
		</div>
	);
}
