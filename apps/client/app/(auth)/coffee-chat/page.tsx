import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CoffeeChatScreen } from './_components/coffee-chat-screen';
import {
	MOCK_COFFEE_CHAT_EVENT_BANNERS,
	MOCK_COFFEE_CHAT_HOME_SUMMARY,
	mockFetchOpenDippers,
} from './_lib/mock-coffee-chat-home';

export const metadata: Metadata = {
	title: '커피챗 - Depromeet',
};

/** 서버 API 연동 전까지 목 데이터로 화면을 그려요. */
export default function CoffeeChatPage() {
	return (
		<Suspense>
			<CoffeeChatScreen
				summary={MOCK_COFFEE_CHAT_HOME_SUMMARY}
				banners={MOCK_COFFEE_CHAT_EVENT_BANNERS}
				fetchOpenDippers={mockFetchOpenDippers}
			/>
		</Suspense>
	);
}
