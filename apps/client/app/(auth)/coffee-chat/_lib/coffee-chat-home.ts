import type { CoffeeChatDipperPage, GetOpenDippersParams } from '@dpm-core/api';

/** 응답 타입은 `@dpm-core/api`의 커피챗 임시 계약을 그대로 써요. */
export type {
	CoffeeChatDipper,
	CoffeeChatDipperPage,
	CoffeeChatEventBanner,
	CoffeeChatHeroCard,
	CoffeeChatHomeSummary,
	CoffeeChatPartner,
	UpcomingCoffeeChat,
} from '@dpm-core/api';

export const COFFEE_CHAT_TABS = ['coffee-chat', 'meetup'] as const;
export type CoffeeChatTab = (typeof COFFEE_CHAT_TABS)[number];

export const COFFEE_CHAT_TAB_LABELS = {
	'coffee-chat': '커피챗',
	meetup: '모임',
} as const satisfies Record<CoffeeChatTab, string>;

/** 다른 커피챗 화면은 후속 이슈에서 만들어요. 경로는 여기 한 곳에서 관리해요. */
export const COFFEE_CHAT_ROUTES = {
	home: '/coffee-chat',
	my: '/coffee-chat/my',
	myReceivedRequests: '/coffee-chat/my?tab=requests&direction=received',
	notifications: '/coffee-chat/notifications',
	settings: '/coffee-chat/settings',
	settingsPreview: '/coffee-chat/settings/preview',
	request: (coffeeChatId: number) => `/coffee-chat/requests/${coffeeChatId}`,
	historyDetail: (coffeeChatId: number) => `/coffee-chat/history/${coffeeChatId}`,
	requestCounter: (coffeeChatId: number) => `/coffee-chat/requests/${coffeeChatId}/counter`,
	review: (coffeeChatId: number) => `/coffee-chat/${coffeeChatId}/review`,
	talkMenu: (coffeeChatId: number) => `/coffee-chat/${coffeeChatId}/talk-menu`,
	dipperCard: (memberId: number) => `/coffee-chat/dippers/${memberId}?source=coffee-chat`,
	apply: (memberId: number) => `/coffee-chat/dippers/${memberId}/apply`,
	applySchedule: (memberId: number) => `/coffee-chat/dippers/${memberId}/apply/schedule`,
	applyOpenChat: (memberId: number) => `/coffee-chat/dippers/${memberId}/apply/open-chat`,
	applyComplete: (memberId: number) => `/coffee-chat/dippers/${memberId}/apply/complete`,
} as const;

/** 한 번에 보여주는 이벤트 배너 최대 개수 */
export const MAX_EVENT_BANNERS = 3;

export const DIPPER_PART_FILTERS = ['ALL', 'DESIGN', 'WEB', 'SERVER', 'IOS', 'ANDROID'] as const;
export type DipperPartFilter = (typeof DIPPER_PART_FILTERS)[number];

export const DIPPER_PART_FILTER_LABELS = {
	ALL: '전체',
	DESIGN: '디자인',
	WEB: '웹',
	SERVER: '서버',
	IOS: 'iOS',
	ANDROID: 'Android',
} as const satisfies Record<DipperPartFilter, string>;

/** 열어둔 디퍼 목록을 한 번에 불러오는 개수 */
export const DIPPER_PAGE_SIZE = 20;

export type FetchOpenDippersParams = GetOpenDippersParams;

export type FetchOpenDippers = (params: FetchOpenDippersParams) => Promise<CoffeeChatDipperPage>;

export const isCoffeeChatTab = (value: string | null): value is CoffeeChatTab =>
	COFFEE_CHAT_TABS.some((tab) => tab === value);
