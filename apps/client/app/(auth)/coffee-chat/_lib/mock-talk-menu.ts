import type { ApplyTalkMenuEvent, CoffeeChatTalkMenu, ToggleTalkMenu } from './talk-menu';

export const createMockTalkMenu = (
	coffeeChatId: number,
	overrides: Partial<CoffeeChatTalkMenu> = {},
): CoffeeChatTalkMenu => ({
	coffeeChatId,
	menus: [
		{ menuId: 1, label: '디프만 지원 이유', drink: 'hot-coffee' },
		{ menuId: 2, label: '요즘 빠진 것', drink: 'red-wine' },
		{ menuId: 3, label: '첫 프로젝트', drink: 'cream-frappe' },
		{ menuId: 4, label: '최근 뿌듯한 일', drink: 'iced-coffee' },
		{ menuId: 5, label: '고민 하나', drink: 'latte-art' },
		{ menuId: 6, label: '최근 본 작업', drink: 'peach-ade' },
		{ menuId: 7, label: '협업 꿀팁', drink: 'grape-ade' },
		{ menuId: 8, label: '커피 취향', drink: 'matcha-latte' },
		{ menuId: 9, label: '내년 목표', drink: 'amber-cocktail' },
	],
	talkedMenuIds: [1, 2, 5, 9],
	hasAppliedEvent: false,
	...overrides,
});

export const mockToggleTalkMenu: ToggleTalkMenu = async () => {
	await new Promise((resolve) => setTimeout(resolve, 200));
};

export const mockApplyTalkMenuEvent: ApplyTalkMenuEvent = async () => {
	await new Promise((resolve) => setTimeout(resolve, 300));
};
