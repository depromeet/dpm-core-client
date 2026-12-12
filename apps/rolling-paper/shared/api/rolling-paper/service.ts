import { api, type BaseResponse } from '../instance';
import type {
	CreateInviteResponse,
	EventResponse,
	InvitationPreviewResponse,
	MyInfoResponse,
	RecipientsResponse,
	ReceivedRollingPapersResponse,
	ReportRollingPaperRequest,
	RollingPaperPageResponse,
	SentRollingPapersResponse,
	WriteReplyRequest,
	WriteRollingPaperRequest,
	WriteRollingPaperResponse,
	WriteViaInviteRequest,
} from './models';

export const rollingPaperService = {
	event: async () => {
		const { data } = await api.get<BaseResponse<EventResponse>>('v1/rolling-papers/event').json();
		return data;
	},
	myInfo: async () => {
		const { data } = await api.get<BaseResponse<MyInfoResponse>>('v1/rolling-papers/me').json();
		return data;
	},
	logout: async () => {
		await api.post('auth/logout');
	},
	withdraw: async () => {
		await api.delete('v1/rolling-papers/me');
	},
	received: async () => {
		const { data } = await api
			.get<BaseResponse<ReceivedRollingPapersResponse>>('v1/rolling-papers/me/received')
			.json();
		return data;
	},
	sent: async () => {
		const { data } = await api
			.get<BaseResponse<SentRollingPapersResponse>>('v1/rolling-papers/me/sent')
			.json();
		return data;
	},
	markAsRead: async (rollingPaperId: number) => {
		await api.patch(`v1/rolling-papers/${rollingPaperId}/read`);
	},
	report: async ({ path, body }: ReportRollingPaperRequest) => {
		await api.post(`v1/rolling-papers/${path.rollingPaperId}/reports`, { json: body });
	},
	recipients: async () => {
		const { data } = await api
			.get<BaseResponse<RecipientsResponse>>('v1/rolling-papers/recipients')
			.json();
		return data;
	},
	memberRollingPapers: async (memberId: number) => {
		const { data } = await api
			.get<BaseResponse<RollingPaperPageResponse>>(`v1/members/${memberId}/rolling-papers`)
			.json();
		return data;
	},
	invitationPreview: async (slug: string) => {
		const { data } = await api
			.get<BaseResponse<InvitationPreviewResponse>>(
				`v1/rolling-papers/invites/${encodeURIComponent(slug)}`,
			)
			.json();
		return data;
	},
	inviteRollingPapers: async (slug: string) => {
		const { data } = await api
			.get<BaseResponse<RollingPaperPageResponse>>(
				`v1/rolling-papers/invites/${encodeURIComponent(slug)}/rolling-papers`,
			)
			.json();
		return data;
	},
	writeToMember: async ({ path, body }: WriteRollingPaperRequest) => {
		const { data } = await api
			.post<BaseResponse<WriteRollingPaperResponse>>(`v1/members/${path.memberId}/rolling-papers`, {
				json: body,
			})
			.json();
		return data;
	},
	writeViaInvite: async ({ path, body }: WriteViaInviteRequest) => {
		const { data } = await api
			.post<BaseResponse<WriteRollingPaperResponse>>(
				`v1/rolling-papers/invites/${encodeURIComponent(path.slug)}/rolling-papers`,
				{ json: body },
			)
			.json();
		return data;
	},
	writeReply: async ({ path, body }: WriteReplyRequest) => {
		const { data } = await api
			.post<BaseResponse<WriteRollingPaperResponse>>(
				`v1/rolling-papers/${path.rollingPaperId}/replies`,
				{ json: body },
			)
			.json();
		return data;
	},
	createInvite: async () => {
		const { data } = await api
			.post<BaseResponse<CreateInviteResponse>>('v1/rolling-papers/me/invite')
			.json();
		return data;
	},
};
