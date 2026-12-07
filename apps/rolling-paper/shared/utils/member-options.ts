const partLabels = {
	WEB: '웹',
	SERVER: '서버',
	DESIGN: '디자이너',
	IOS: 'IOS',
	ANDROID: '안드로이드',
	UNASSIGNED: '미배정',
};

export const teamOptions = [1, 2, 3, 4, 5, 6, 7, null].map(formatTeam);
export const partOptions = Object.values(partLabels);

export type Part = keyof typeof partLabels | null;

export function formatTeam(teamNumber: number | null) {
	return teamNumber == null ? '미배정' : `${teamNumber}팀`;
}

export function formatPart(part: Part | null) {
	return part == null ? '미배정' : partLabels[part];
}
