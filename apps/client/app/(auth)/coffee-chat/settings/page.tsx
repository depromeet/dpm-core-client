import type { Metadata } from 'next';

import { CoffeeChatSettingsScreen } from '../_components/coffee-chat-settings-screen';
import { MOCK_COFFEE_CHAT_SETTINGS } from '../_lib/mock-coffee-chat-settings';

export const metadata: Metadata = {
	title: '커피챗 설정 - Depromeet',
};

/** 서버 API가 나오기 전까지 목 데이터로 그려요. */
export default function CoffeeChatSettingsPage() {
	return <CoffeeChatSettingsScreen initialSettings={MOCK_COFFEE_CHAT_SETTINGS} />;
}
