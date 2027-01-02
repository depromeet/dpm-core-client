import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ReviewPageContent } from '../../_components/review-screen';
import { createMockReviewTarget } from '../../_lib/mock-review';

export const metadata: Metadata = {
	title: '커피챗 후기 - Depromeet',
};

export default async function CoffeeChatReviewPage({
	params,
}: {
	params: Promise<{ coffeeChatId: string }>;
}) {
	const { coffeeChatId } = await params;
	const parsedCoffeeChatId = Number(coffeeChatId);
	if (!Number.isInteger(parsedCoffeeChatId) || parsedCoffeeChatId <= 0) notFound();

	// 서버 API가 나오기 전까지 목 데이터로 그려요.
	return <ReviewPageContent target={createMockReviewTarget(parsedCoffeeChatId)} />;
}
