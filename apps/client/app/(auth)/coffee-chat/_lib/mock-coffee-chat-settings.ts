import type { CoffeeChatSettings, SaveCoffeeChatSettings } from './coffee-chat-settings';

export const MOCK_COFFEE_CHAT_SETTINGS: CoffeeChatSettings = {
	isOpen: true,
	availableTimes: [
		{ days: ['MON', 'TUE', 'WED', 'THU', 'FRI'], startTime: '19:00', endTime: '22:00', memo: null },
		{ days: ['SAT'], startTime: '18:00', endTime: '21:00', memo: '세션 끝나고' },
	],
};

export const mockSaveCoffeeChatSettings: SaveCoffeeChatSettings = async () => {
	await new Promise((resolve) => setTimeout(resolve, 300));
};
