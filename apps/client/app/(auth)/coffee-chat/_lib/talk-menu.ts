export const TALK_MENU_DRINKS = [
	'hot-coffee',
	'red-wine',
	'cream-frappe',
	'iced-coffee',
	'latte-art',
	'peach-ade',
	'grape-ade',
	'matcha-latte',
	'amber-cocktail',
] as const;
export type TalkMenuDrink = (typeof TALK_MENU_DRINKS)[number];

export interface TalkMenu {
	menuId: number;
	/** 예) 디프만 지원 이유 · 운영진이 기수별로 정해요. */
	label: string;
	drink: TalkMenuDrink;
}

export interface CoffeeChatTalkMenu {
	coffeeChatId: number;
	/** 자판기 칸 순서대로 9개 */
	menus: TalkMenu[];
	/** 이야기 나눈 메뉴 */
	talkedMenuIds: number[];
	/** 9개를 모두 나눈 뒤 기프티콘 이벤트에 응모했는지 · 커피챗 한 건에 한 번이에요. */
	hasAppliedEvent: boolean;
}

/** 메뉴를 누를 때마다 서버에 저장해요. 실패하면 화면을 되돌려요. */
export type ToggleTalkMenu = (params: {
	coffeeChatId: number;
	menuId: number;
	talked: boolean;
}) => Promise<void>;

export type ApplyTalkMenuEvent = (coffeeChatId: number) => Promise<void>;

/** 디스플레이 카운터 · `04 / 09` */
export const formatTalkedCount = (talkedCount: number, total: number) =>
	`${String(talkedCount).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
