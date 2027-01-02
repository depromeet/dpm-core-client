import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CoffeeChatHistoryDetailContainer } from '../../_components/coffee-chat-history-detail-screen';

export const metadata: Metadata = {
	title: '커피챗 상세 - Depromeet',
};

export default async function CoffeeChatHistoryDetailPage({
	params,
}: {
	params: Promise<{ coffeeChatId: string }>;
}) {
	const { coffeeChatId } = await params;
	const parsedCoffeeChatId = Number(coffeeChatId);
	if (!Number.isInteger(parsedCoffeeChatId) || parsedCoffeeChatId <= 0) notFound();

	// 서버 API가 나오기 전까지 목 데이터로 그려요.
	return <CoffeeChatHistoryDetailContainer coffeeChatId={parsedCoffeeChatId} />;
}
