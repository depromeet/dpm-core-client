export const memberTeamOptions = ['미배정', '1팀', '2팀', '3팀', '4팀', '5팀', '6팀'] as const;
export const memberPartOptions = ['미배정', '디자이너', '웹', '안드로이드', 'IOS', '서버'] as const;

export interface Member {
	id: number;
	name: string;
	team: (typeof memberTeamOptions)[number];
	part: (typeof memberPartOptions)[number];
}
