import Image from 'next/image';
import type { Part } from '@dpm-core/api';
import { cn } from '@dpm-core/utils/cn';

import { cohort } from '@/constants/cohort';
import { getMemberPartLabel } from '@/lib/member/part';
import { isExistPart } from '@/lib/utils';

interface ProfileProps {
	part: Part | null;
	name: string;
	teamNumber: number | null;
	inline?: boolean;
	badge?: React.ReactNode;
	isAdmin?: boolean;
	size?: number;
}

export const Profile = (props: ProfileProps) => {
	const { part, name, teamNumber, isAdmin = false, size = 40, inline = false, badge } = props;

	const teamLabel = teamNumber === null || teamNumber === 0 ? '팀 미배정' : `${teamNumber}팀`;
	const partLabel = isExistPart(part) ? getMemberPartLabel(part) : '미배정';

	const metaItems = [isAdmin && '운영진', teamLabel, partLabel].filter(Boolean);

	return (
		<div className="flex items-center gap-4">
			<div className={cn('shrink-0 rounded-full bg-background-strong')}>
				<Image
					width={size}
					height={size}
					src={isExistPart(part) ? cohort[part] : cohort.ETC}
					alt={`${part}_프로필_이미지`}
				/>
			</div>
			<div className={cn('flex gap-0.5', inline ? 'flex-row items-center gap-4' : 'flex-col')}>
				{badge ? (
					<div className="flex min-w-0 flex-wrap items-center gap-2">
						<span className="text-body1 font-semibold break-all">{name}</span>
						{badge}
					</div>
				) : (
					<span className="text-body1 font-semibold">{name}</span>
				)}
				<div className="flex flex-wrap gap-1.5 text-caption1 font-medium text-label-assistive">
					{metaItems.map((item, idx) => (
						<div key={`${item}`} className="flex items-center gap-1.5">
							{idx !== 0 && <span className="h-3.5 w-px bg-line-subtle" />}
							<span>{item}</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
