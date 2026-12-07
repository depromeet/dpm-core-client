export interface EventResponse {
	startAt: string;
	endAt: string;
	status: 'OPEN' | 'BEFORE' | 'CLOSED';
	serverNow: string;
}

export interface MyInfoResponse {
	isDeeper: boolean;
	name: string;
	receivedCount: number;
	sentCount: number;
	newCount: number;
}

export interface CreateInviteResponse {
	inviteSlug: string;
}
