import type { Part } from '../member/types';

/**
 * 커피챗 API 응답 타입이에요.
 * 서버 API가 아직 없어서 기능명세(SEC-01)의 백엔드 항목으로 정한 임시 계약이에요.
 * 서버 스펙이 나오면 이 파일과 `remote.ts`의 경로만 맞추면 돼요.
 */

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

/** 홈 요약 · `GET v1/coffee-chats/home` (임시) */
export interface CoffeeChatHomeSummary {
	hasUnreadNotification: boolean;
	heroCard: CoffeeChatHeroCard;
}

/** 노출 중인 이벤트 배너 · `GET v1/coffee-chats/banners` (임시, 기수별) */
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

export type CoffeeChatDipperPart = 'ALL' | Exclude<Part, 'ETC'>;

export interface CoffeeChatDipper {
	memberId: number;
	name: string;
	part: Part;
	teamNumber: number;
	/** 회사 인증을 하지 않았으면 비어 있어요. */
	company: string | null;
}

/** 열어둔 디퍼 목록 · `GET v1/coffee-chats/dippers` (임시) · 나는 빼고, 정렬은 서버가 해요. */
export interface CoffeeChatDipperPage {
	/** 지금 고른 파트의 열어둔 디퍼 전체 수 */
	totalCount: number;
	dippers: CoffeeChatDipper[];
	page: number;
	hasNext: boolean;
}

export interface GetOpenDippersParams {
	part: CoffeeChatDipperPart;
	page: number;
	size: number;
}
