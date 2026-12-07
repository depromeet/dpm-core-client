import { api, type BaseResponse } from '../instance';
import type {
	CreateInviteResponse,
	EventResponse,
	MyInfoResponse,
	RecipientsResponse,
	RollingPaperPageResponse,
	WriteRollingPaperRequest,
	WriteRollingPaperResponse,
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
	writeToMember: async ({ path, body }: WriteRollingPaperRequest) => {
		const { data } = await api
			.post<BaseResponse<WriteRollingPaperResponse>>(`v1/members/${path.memberId}/rolling-papers`, {
				json: body,
			})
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
