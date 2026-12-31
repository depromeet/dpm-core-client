import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

import { ApplyDraftGuard } from '../../../_components/apply-draft-guard';
import { ApplyFlowProvider } from '../../../_components/apply-flow-provider';
import { getMockApplyPartner } from '../../../_lib/mock-apply';

/** 신청 1/3 · 2/3 · 3/3 · 완료가 같은 신청 상태를 쓰도록 단계 화면을 감싸요. */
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

	// 서버 API가 나오기 전까지 목 데이터로 신청 상대 정보와 가능한 슬롯을 그려요.
	return (
		<ApplyFlowProvider key={parsedMemberId} partner={getMockApplyPartner(parsedMemberId)}>
			<ApplyDraftGuard>{children}</ApplyDraftGuard>
		</ApplyFlowProvider>
	);
}
