import type { Metadata } from 'next';

import { NotificationPageContent } from '../_components/notification-screen';

export const metadata: Metadata = {
	title: '커피챗 알림 - Depromeet',
};

/** 서버 API가 나오기 전까지 목 데이터와 고정 시각으로 그려요. */
export default function CoffeeChatNotificationPage() {
	return <NotificationPageContent />;
}
