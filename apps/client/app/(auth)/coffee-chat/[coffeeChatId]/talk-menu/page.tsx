import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { TalkMenuScreen } from '../../_components/talk-menu-screen';
import { createMockTalkMenu } from '../../_lib/mock-talk-menu';

export const metadata: Metadata = {
	title: '오늘의 토크 메뉴 - Depromeet',
};

export default async function TalkMenuPage({
	params,
}: {
	params: Promise<{ coffeeChatId: string }>;
}) {
	const { coffeeChatId } = await params;
	const parsedCoffeeChatId = Number(coffeeChatId);
	if (!Number.isInteger(parsedCoffeeChatId) || parsedCoffeeChatId <= 0) notFound();

	// 확정된 커피챗에서만 열려요. 서버 API가 나오기 전까지 목 데이터로 그려요.
	return <TalkMenuScreen talkMenu={createMockTalkMenu(parsedCoffeeChatId)} />;
}
