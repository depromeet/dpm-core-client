import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { ApplyFlowProvider } from '../../../_components/apply-flow-provider';
import { getMockDipperCard } from '../../../_lib/mock-dipper-card';

/** 신청 1/2 · 2/2가 같은 신청 상태를 쓰도록 단계 화면을 감싸요. */
export default async function CoffeeChatApplyLayout({
	params,
	children,
}: {
	params: Promise<{ memberId: string }>;
	children: ReactNode;
}) {
	const { memberId } = await params;
	const parsedMemberId = Number(memberId);
	if (!Number.isInteger(parsedMemberId) || parsedMemberId <= 0) notFound();

	// 서버 API가 나오기 전까지 디퍼 명함 목 데이터에서 신청 상대 정보를 가져와요.
	const { name, availableTimes } = getMockDipperCard(parsedMemberId);

	return (
		<ApplyFlowProvider partner={{ memberId: parsedMemberId, name, availableTimes }}>
			{children}
		</ApplyFlowProvider>
	);
}
