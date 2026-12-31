import Image from 'next/image';
import { Separator, Txt } from '@depromeet/dpm-system';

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
			<Image
				src={getProfileImage(name, 'dark')}
				alt=""
				width={60}
				height={60}
				loading="eager"
				decoding="sync"
				className="size-15 shrink-0"
			/>
			<div className="flex min-w-0 flex-col gap-1">
				<Txt variant="body1" weight="semibold" className="wrap-break-word">
					{name}
				</Txt>
				{isDeeper ? (
					<Txt
						as="span"
						variant="body2"
						weight="medium"
						className="text-rp-label-night-assistive flex flex-wrap items-center gap-1.5 leading-[1.33]"
					>
						{cohort != null ? (
							<>
								<span>{cohort}기</span>
								<Separator orientation="vertical" className="bg-rp-sora-muted h-3.5" />
							</>
						) : null}
						<span>{teamNumber == null ? '팀 미배정' : formatTeam(teamNumber)}</span>
						<Separator orientation="vertical" className="bg-rp-sora-muted h-3.5" />
						<span>{formatPart(part ?? null)}</span>
					</Txt>
				) : null}
			</div>
		</div>
	);
}
