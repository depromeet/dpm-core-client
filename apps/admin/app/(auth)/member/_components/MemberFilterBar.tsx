'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ManagedMemberPart, ManagedMemberType, MemberActivityStatus } from '@dpm-core/api';

import { getCurrentCohortTeamsQuery } from '@/remotes/queries/cohort';

import { MEMBER_TYPE_OPTIONS, ACTIVITY_STATUS_OPTIONS, PART_OPTIONS } from '../_constants';
import { toTeamOptions } from '../_lib/team-options';
import { MultiSelectFilter } from './MultiSelectFilter';

interface MemberFilterBarProps {
	parts: ManagedMemberPart[];
	teamNumbers: number[];
	memberTypes: ManagedMemberType[];
	activityStatuses: MemberActivityStatus[];
	onPartsChange: (next: ManagedMemberPart[]) => void;
	onTeamNumbersChange: (next: number[]) => void;
	onMemberTypesChange: (next: ManagedMemberType[]) => void;
	onActivityStatusesChange: (next: MemberActivityStatus[]) => void;
}

/** 승인 완료 탭의 필터 묶음. 각 필터는 자기 값만 알고 서로를 모른다. */
export const MemberFilterBar = ({
	parts,
	teamNumbers,
	memberTypes,
	activityStatuses,
	onPartsChange,
	onTeamNumbersChange,
	onMemberTypesChange,
	onActivityStatusesChange,
}: MemberFilterBarProps) => {
	const { data: teams } = useQuery(getCurrentCohortTeamsQuery);
	const teamOptions = useMemo(
		() => toTeamOptions(teams ?? []).map(({ value, label }) => ({ value: String(value), label })),
		[teams],
	);

	return (
		<div className="flex items-center gap-2">
			<MultiSelectFilter
				title="팀별"
				options={teamOptions}
				value={teamNumbers.map(String)}
				onChange={(next) => onTeamNumbersChange(next.map(Number))}
			/>
			<MultiSelectFilter
				title="파트별"
				options={PART_OPTIONS}
				value={parts}
				onChange={onPartsChange}
			/>
			<MultiSelectFilter
				title="활동 상태별"
				options={ACTIVITY_STATUS_OPTIONS}
				value={activityStatuses}
				onChange={onActivityStatusesChange}
			/>
			<MultiSelectFilter
				title="멤버 타입별"
				options={MEMBER_TYPE_OPTIONS}
				value={memberTypes}
				onChange={onMemberTypesChange}
			/>
		</div>
	);
};
