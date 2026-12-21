import type { Part } from '@dpm-core/api';

/**
 * 커피챗 홈 화면이 그리는 데이터 모양이에요.
 * 서버 API가 나오기 전까지 퍼블리싱용으로 쓰고, 연동할 때 `@dpm-core/api` 타입으로 옮겨요.
 */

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

export interface CoffeeChatEventBanner {
	bannerId: number;
	/** 배너 위 작은 라벨. 예) Event */
	label: string;
	title: string;
	/** 운영진이 등록한 이미지. 없으면 기본 커피잔 그림을 써요. */
	imageUrl: string | null;
	/** 누르면 여는 이벤트 안내 화면 */
	linkUrl: string;
}

export interface CoffeeChatHomeSummary {
	hasUnreadNotification: boolean;
	heroCard: CoffeeChatHeroCard;
}

export interface CoffeeChatPartner {
	memberId: number;
	name: string;
	part: Part;
	teamNumber: number;
}

export interface UpcomingCoffeeChat {
	coffeeChatId: number;
	/** 확정된 만남 일시 (ISO 8601) */
	scheduledAt: string;
	/** 만남까지 남은 날 (KST 날짜 기준, 0이면 오늘) */
	dDay: number;
	place: string;
	partner: CoffeeChatPartner;
	/** 확정된 상대에게만 내려줘요. 없으면 오픈채팅 버튼을 숨겨요. */
	openChatUrl: string | null;
}

/**
 * 상단 카드는 서버가 정한 case 한 장만 보여줘요. 클라이언트에서 우선순위를 다시 계산하지 않아요.
 * UPCOMING > RECEIVED > CLOSED > OPEN 순서이고, 해당하는 카드가 없으면 NONE이에요.
 */
export type CoffeeChatHeroCard =
	| { case: 'UPCOMING'; coffeeChats: UpcomingCoffeeChat[] }
	| {
			case: 'RECEIVED';
			pendingCount: number;
			/** 받은 신청이 하나일 때 그 신청으로 바로 가요. */
			pendingCoffeeChatId: number | null;
	  }
	| { case: 'CLOSED' }
	| { case: 'OPEN'; openDipperCount: number }
	| { case: 'NONE' };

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

export interface CoffeeChatDipper {
	memberId: number;
	name: string;
	part: Part;
	teamNumber: number;
	/** 회사 인증을 하지 않았으면 비어 있어요. */
	company: string | null;
}

export interface CoffeeChatDipperPage {
	/** 지금 고른 파트의 열어둔 디퍼 전체 수 */
	totalCount: number;
	dippers: CoffeeChatDipper[];
	page: number;
	hasNext: boolean;
}

export interface FetchOpenDippersParams {
	part: DipperPartFilter;
	page: number;
	size: number;
}

export type FetchOpenDippers = (params: FetchOpenDippersParams) => Promise<CoffeeChatDipperPage>;

export const isCoffeeChatTab = (value: string | null): value is CoffeeChatTab =>
	COFFEE_CHAT_TABS.some((tab) => tab === value);
