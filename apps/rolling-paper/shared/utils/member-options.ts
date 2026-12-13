const partLabels = {
	WEB: '웹',
	SERVER: '서버',
	DESIGN: '디자이너',
	IOS: 'IOS',
	ANDROID: '안드로이드',
	UNASSIGNED: '미배정',
};

export const partOptions = Object.values(partLabels);

export type Part = keyof typeof partLabels | null;

export function formatTeam(teamNumber: number | null) {
	switch (teamNumber) {
		case null:
			return '미배정';
		case 10001:
			return '운영진팀';
		case 10002:
			return '코어팀';
		default:
			return `${teamNumber}팀`;
	}
}

export function formatPart(part: Part | null) {
	return part == null ? '미배정' : partLabels[part];
}
