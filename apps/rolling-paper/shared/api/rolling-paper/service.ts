import { api, type BaseResponse } from '../instance';
import type {
	CreateInviteResponse,
	EventResponse,
	MyInfoResponse,
	RecipientsResponse,
	RollingPaperPageResponse,
} from './models';

export const rollingPaperService = {
	event: async () => {
		const { data } = await api.get<BaseResponse<EventResponse>>('v3/rolling-papers/event').json();
		return data;
	},
	myInfo: async () => {
		const { data } = await api.get<BaseResponse<MyInfoResponse>>('v3/rolling-papers/me').json();
		return data;
	},
	recipients: async () => {
		const { data } = await api
			.get<BaseResponse<RecipientsResponse>>('v3/rolling-papers/recipients')
			.json();
		return data;
	},
	memberRollingPapers: async (memberId: number) => {
		const { data } = await api
			.get<BaseResponse<RollingPaperPageResponse>>(`v1/members/${memberId}/rolling-papers`)
			.json();
		return data;
	},
	createInvite: async () => {
		const { data } = await api
			.post<BaseResponse<CreateInviteResponse>>('v3/rolling-papers/me/invite')
			.json();
		return data;
	},
};
