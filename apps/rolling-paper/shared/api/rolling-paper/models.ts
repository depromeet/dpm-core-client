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

export interface RollingPaperParticipant {
	name?: string | null;
	memberId?: number | null;
	isDeeper: boolean;
	unknown: boolean;
	cohort?: number | null;
	teamNumber?: number | null;
	part?: Part;
}

export interface RollingPaperPageItem {
	rollingPaperId: number;
	stationery: 'HOLLY' | 'BELL' | 'TREE' | 'SNOWMAN';
	visibility: 'PUBLIC' | 'PRIVATE';
	writtenByMe: boolean;
	isSecret: boolean;
	sender?: RollingPaperParticipant | null;
	content?: string | null;
	createdAt?: string | null;
}

export interface RollingPaperPageResponse {
	owner: RollingPaperParticipant;
	receivedCount: number;
	rollingPapers: RollingPaperPageItem[];
}
