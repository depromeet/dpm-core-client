import { http } from '../http';
import type {
	CoffeeChatDipperCardDetail,
	CoffeeChatDipperPage,
	CoffeeChatEventBanner,
	CoffeeChatHomeSummary,
	GetOpenDippersParams,
} from './types';

/** 경로는 임시 계약이에요. 서버 스펙이 나오면 여기만 맞춰요. */
export const coffeeChat = {
	getHomeSummary: () => http.get<CoffeeChatHomeSummary>('v1/coffee-chats/home'),
	getEventBanners: () => http.get<CoffeeChatEventBanner[]>('v1/coffee-chats/banners'),
	getOpenDippers: ({ part, page, size }: GetOpenDippersParams) =>
		http.get<CoffeeChatDipperPage>('v1/coffee-chats/dippers', {
			searchParams: { ...(part === 'ALL' ? {} : { part }), page, size },
		}),
	getDipperCardDetail: (memberId: number) =>
		http.get<CoffeeChatDipperCardDetail>(`v1/coffee-chats/dippers/${memberId}`),
};
