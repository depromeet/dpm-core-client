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

export interface InvitationPreviewResponse {
	ownerName: string;
	receivedCount: number;
	isMine: boolean;
}

interface RollingPaperRecipient {
	memberId: number;
	name: string;
	teamNumber: number | null;
	part: Part;
	alreadyWritten: boolean;
}

export interface RecipientsResponse {
	myTeamNumber?: number | null;
	recipients: RollingPaperRecipient[];
	teams: { number: number; displayName: string }[];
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

type RollingPaperStationery = 'HOLLY' | 'BELL' | 'TREE' | 'SNOWMAN';
type RollingPaperVisibility = 'PUBLIC' | 'PRIVATE';

export interface WriteRollingPaperRequest {
	path: {
		memberId: number;
	};
	body: {
		stationery: RollingPaperStationery;
		content: string;
		visibility: RollingPaperVisibility;
		requestKey: string;
	};
}

export interface WriteRollingPaperResponse {
	rollingPaperId: number;
}

export interface WriteViaInviteRequest {
	path: {
		slug: string;
	};
	body: WriteRollingPaperRequest['body'];
}

export type RollingPaperReportReason = 'ABUSE' | 'SEXUAL' | 'SPAM' | 'PRIVACY' | 'ETC';

export interface ReportRollingPaperRequest {
	path: {
		rollingPaperId: number;
	};
	body: { reason: Exclude<RollingPaperReportReason, 'ETC'> } | { reason: 'ETC'; detail: string };
}

export interface WriteReplyRequest {
	path: {
		rollingPaperId: number;
	};
	body: WriteRollingPaperRequest['body'];
}

export interface RollingPaperPageItem {
	rollingPaperId: number;
	stationery: RollingPaperStationery;
	visibility: RollingPaperVisibility;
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

interface MyRollingPaperItem {
	rollingPaperId: number;
	content: string;
	stationery: RollingPaperStationery;
	visibility: RollingPaperVisibility;
	createdAt: string;
}

export interface ReceivedRollingPaper extends MyRollingPaperItem {
	fromGift: boolean;
	hasReplied: boolean;
	sender: RollingPaperParticipant;
	isNew: boolean;
	isReply: boolean;
	canReply: boolean;
}

export interface SentRollingPaper extends MyRollingPaperItem {
	receiver: RollingPaperParticipant;
}

export interface ReceivedRollingPapersResponse {
	rollingPapers: ReceivedRollingPaper[];
}

export interface SentRollingPapersResponse {
	rollingPapers: SentRollingPaper[];
	pendingRollingPapers: PendingRollingPaper[];
}

export type CreateGiftRequest = WriteRollingPaperRequest['body'] & {
	recipientName: string;
};

export interface CreateGiftResponse {
	giftId: number;
	token: string;
}

export interface GiftPreviewResponse {
	senderName: string;
	state: 'CLAIMABLE' | 'MINE' | 'CLAIMED_BY_ME' | 'CLAIMED_BY_OTHER' | 'EVENT_CLOSED';
}

export interface PendingRollingPaper extends Omit<MyRollingPaperItem, 'rollingPaperId'> {
	giftId: number;
	token: string;
	recipientName: string;
}
