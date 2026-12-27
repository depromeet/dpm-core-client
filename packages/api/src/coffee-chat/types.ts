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

export type Weekday = 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI' | 'SAT' | 'SUN';

/** 후기에서 고르는 키워드 코드값이에요. 라벨은 화면에서 그려요. */
export type CoffeeChatReviewKeyword =
	| 'EXPLAINS_WELL'
	| 'ON_TIME'
	| 'WANT_TO_MEET_AGAIN'
	| 'LISTENS_WELL'
	| 'HELPFUL_INDUSTRY_TALK';

export interface CoffeeChatAvailableTime {
	days: Weekday[];
	/** KST `HH:mm` */
	startTime: string;
	endTime: string;
	/** 예) 세션 끝나고 */
	memo: string | null;
}

export interface CoffeeChatKeywordStat {
	keyword: CoffeeChatReviewKeyword;
	/** 이 키워드를 고른 후기 비율 (0–100) */
	percent: number;
}

/** 커피챗을 한 적이 있는 디퍼만 내려줘요. 없으면 명함에 첫 커피챗 안내를 보여줘요. */
export interface CoffeeChatDipperHistory {
	/** 또 만나고 싶어요 = ‘다시 만나고 싶어요’를 고른 후기 / 전체 후기 */
	revisit: { percent: number; count: number; total: number };
	/** 매칭률 = 응답 기한 안에 답한 신청 / 받은 신청 */
	matching: { percent: number; averageResponseMinutes: number | null };
	/** 후기가 적으면 서버가 요약을 만들지 않아요. 없으면 영역을 숨겨요. */
	reviewSummary: { text: string; reviewCount: number } | null;
	keywords: { reviewerCount: number; stats: CoffeeChatKeywordStat[] };
}

/**
 * 하단 CTA로 신청할 수 있는지 서버가 판단해서 내려줘요. 신청을 만들 때 서버가 같은 조건을 다시 검사해요.
 * - SENT_LIMIT: 보낸 신청 3건이 응답을 기다리는 중
 * - WAITING_RESPONSE: 이 상대에게 보낸 신청이 응답을 기다리는 중
 * - REAPPLY_LOCKED: 이 상대에게 거절 · 만료된 지 7일이 지나지 않음
 * 비활성 사유 문구(message)는 서버 값을 그대로 보여줘요.
 */
export type CoffeeChatApplyAvailability =
	| { status: 'AVAILABLE' }
	| {
			status: 'UNAVAILABLE';
			reason: 'SENT_LIMIT' | 'WAITING_RESPONSE' | 'REAPPLY_LOCKED';
			message: string;
	  }
	/** CLOSED: 상대가 열어두기를 끔 · MINE: 내 명함 */
	| { status: 'HIDDEN'; reason: 'CLOSED' | 'MINE' };

/**
 * 디퍼 명함의 커피챗 정보 · `GET v1/coffee-chats/dippers/{memberId}` (임시)
 * 이름 · 기수 · 팀 · 파트는 디퍼 프로필 카드 API(`GET v3/members/{memberId}/profile`)에서 받아요.
 */
export interface CoffeeChatDipperCardDetail {
	/** 회사 인증을 하지 않았으면 비어 있어요. */
	company: string | null;
	/** 마이페이지에 연결한 링크. 연결하지 않은 링크는 내려오지 않아요. */
	links: string[];
	introduction: string | null;
	interests: string[];
	availableTimes: CoffeeChatAvailableTime[];
	history: CoffeeChatDipperHistory | null;
	apply: CoffeeChatApplyAvailability;
}
