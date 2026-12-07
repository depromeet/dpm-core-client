import type { Part } from '@/shared/utils';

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

export interface RollingPaperRecipient {
	memberId: number;
	name: string;
	teamNumber?: number | null;
	part: Part;
	alreadyWritten: boolean;
}

export interface RecipientsResponse {
	myTeamNumber?: number | null;
	recipients: RollingPaperRecipient[];
}
