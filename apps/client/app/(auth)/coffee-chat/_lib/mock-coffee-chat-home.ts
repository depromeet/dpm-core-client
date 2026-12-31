import type {
	CoffeeChatDipper,
	CoffeeChatEventBanner,
	CoffeeChatHomeSummary,
	FetchOpenDippers,
	UpcomingCoffeeChat,
} from './coffee-chat-home';

/** 서버 API가 나오기 전까지 커피챗 홈 퍼블리싱에 쓰는 목 데이터예요. */
export const MOCK_UPCOMING_COFFEE_CHATS: UpcomingCoffeeChat[] = [
	{
		coffeeChatId: 11,
		scheduledAt: '2026-12-12T18:30:00+09:00',
		dDay: 1,
		place: '세션 장소 앞 카페',
		partner: { memberId: 101, name: '김디자', part: 'DESIGN', teamNumber: 3 },
		openChatUrl: 'https://open.kakao.com/o/coffee-chat-sample',
	},
	{
		coffeeChatId: 12,
		scheduledAt: '2026-12-16T19:00:00+09:00',
		dDay: 5,
		place: '강남역 2번 출구 근처 카페',
		partner: { memberId: 102, name: '이서버', part: 'SERVER', teamNumber: 5 },
		openChatUrl: null,
	},
];

export const MOCK_COFFEE_CHAT_HOME_SUMMARY: CoffeeChatHomeSummary = {
	hasUnreadNotification: true,
	heroCard: { case: 'UPCOMING', coffeeChats: MOCK_UPCOMING_COFFEE_CHATS },
};

export const MOCK_COFFEE_CHAT_EVENT_BANNERS: CoffeeChatEventBanner[] = [
	{
		bannerId: 1,
		label: 'Event',
		title: '첫 커피챗 5팀에게 커피를 쏴요',
		imageUrl: null,
		linkUrl: '/coffee-chat',
	},
];

const MOCK_DIPPER_SEEDS: Omit<CoffeeChatDipper, 'memberId'>[] = [
	{ name: '김디자', part: 'DESIGN', teamNumber: 3, company: '토스 재직' },
	{ name: '최웹', part: 'WEB', teamNumber: 1, company: '당근 재직' },
	{ name: '이서버', part: 'SERVER', teamNumber: 5, company: '네이버 재직' },
	{ name: '박아이', part: 'IOS', teamNumber: 2, company: '카카오 재직' },
	{ name: '정안드', part: 'ANDROID', teamNumber: 4, company: null },
	{ name: '한디자', part: 'DESIGN', teamNumber: 6, company: '라인 재직' },
	{ name: '윤웹', part: 'WEB', teamNumber: 2, company: null },
	{ name: '강서버', part: 'SERVER', teamNumber: 1, company: '쿠팡 재직' },
	{ name: '조아이', part: 'IOS', teamNumber: 5, company: '배민 재직' },
	{ name: '임안드', part: 'ANDROID', teamNumber: 3, company: '야놀자 재직' },
	{ name: '오디자', part: 'DESIGN', teamNumber: 4, company: '무신사 재직' },
	{ name: '서웹', part: 'WEB', teamNumber: 6, company: '토스 재직' },
];

/** 페이지를 넘겨볼 수 있게 같은 디퍼를 이름만 바꿔 늘려요. */
export const createMockOpenDippers = (count: number): CoffeeChatDipper[] =>
	Array.from({ length: count }, (_, index) => {
		const seed = MOCK_DIPPER_SEEDS[index % MOCK_DIPPER_SEEDS.length];
		const round = Math.floor(index / MOCK_DIPPER_SEEDS.length);
		return {
			...seed,
			memberId: 1000 + index,
			name: round === 0 ? seed.name : `${seed.name}${round + 1}`,
		};
	});

export const MOCK_OPEN_DIPPERS = createMockOpenDippers(MOCK_DIPPER_SEEDS.length);

/** 서버의 열어둔 디퍼 목록 API처럼 파트로 거르고 페이지 단위로 잘라서 돌려줘요. */
export const createMockFetchOpenDippers =
	(dippers: CoffeeChatDipper[]): FetchOpenDippers =>
	({ part, page, size }) => {
		const filtered = part === 'ALL' ? dippers : dippers.filter((dipper) => dipper.part === part);
		const start = page * size;
		return Promise.resolve({
			totalCount: filtered.length,
			dippers: filtered.slice(start, start + size),
			page,
			hasNext: start + size < filtered.length,
		});
	};

export const mockFetchOpenDippers = createMockFetchOpenDippers(MOCK_OPEN_DIPPERS);
