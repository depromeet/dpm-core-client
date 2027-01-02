import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CounterProposalPageContent } from '../../../_components/counter-proposal-screen';
import { MOCK_SLOT_CALENDAR } from '../../../_lib/mock-apply-schedule';
import { getMockReceivedRequest } from '../../../_lib/mock-received-request';

export const metadata: Metadata = {
	title: '다른 시간 제안 - Depromeet',
};

export default async function CounterProposalPage({
	params,
}: {
	params: Promise<{ coffeeChatId: string }>;
}) {
	const { coffeeChatId } = await params;
	const parsedCoffeeChatId = Number(coffeeChatId);
	if (!Number.isInteger(parsedCoffeeChatId) || parsedCoffeeChatId <= 0) notFound();

	// 서버 API가 나오기 전까지 목 데이터로 그려요. 고를 수 있는 범위는 내 가능한 시간이에요(확인 필요).
	return (
		<CounterProposalPageContent
			request={getMockReceivedRequest(parsedCoffeeChatId)}
			calendar={MOCK_SLOT_CALENDAR}
		/>
	);
}
