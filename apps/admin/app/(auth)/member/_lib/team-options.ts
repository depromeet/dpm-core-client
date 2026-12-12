import type { CohortTeam } from '@dpm-core/api';

import { UNASSIGNED_TEAM_NUMBER } from '../_constants';

// 미배정은 고정 선택지이므로 응답에 0번 팀이 있어도 한 번만 표시함.
export function toTeamOptions(teams: CohortTeam[]) {
	const assignedTeams = teams.filter(({ number }) => number !== UNASSIGNED_TEAM_NUMBER);
	assignedTeams.sort((first, second) => first.number - second.number);

	return [
		{ value: UNASSIGNED_TEAM_NUMBER, label: '미배정' },
		...assignedTeams.map(({ number, displayName }) => ({ value: number, label: displayName })),
	];
}

export function getTeamLabel(teamNumber: number, options: ReturnType<typeof toTeamOptions>) {
	return options.find(({ value }) => value === teamNumber)?.label ?? `${teamNumber}팀`;
}
