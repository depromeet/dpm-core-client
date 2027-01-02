import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ReceivedRequestPageContent } from '../../_components/received-request-screen';
import { getMockReceivedRequest } from '../../_lib/mock-received-request';

export const metadata: Metadata = {
	title: '받은 신청 - Depromeet',
};

export default async function ReceivedRequestPage({
	params,
}: {
	params: Promise<{ coffeeChatId: string }>;
}) {
	const { coffeeChatId } = await params;
	const parsedCoffeeChatId = Number(coffeeChatId);
	if (!Number.isInteger(parsedCoffeeChatId) || parsedCoffeeChatId <= 0) notFound();

	// 서버 API가 나오기 전까지 목 데이터로 그려요.
	return <ReceivedRequestPageContent request={getMockReceivedRequest(parsedCoffeeChatId)} />;
}
