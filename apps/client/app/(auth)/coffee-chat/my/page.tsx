import type { Metadata } from 'next';

import { MyCoffeeChatPageContent } from '../_components/my-coffee-chat-screen';
import { parseDirectionFilter, parseMyCoffeeChatTab } from '../_lib/my-coffee-chat';

export const metadata: Metadata = {
	title: '내 커피챗 - Depromeet',
};

export default async function MyCoffeeChatPage({
	searchParams,
}: {
	searchParams: Promise<{ tab?: string; direction?: string }>;
}) {
	const { tab, direction } = await searchParams;

	// 서버 API가 나오기 전까지 목 데이터로 그려요.
	return (
		<MyCoffeeChatPageContent
			// 주소의 탭 · 칩이 바뀌어 들어오면(예: 예정 카드에서 다시 진입) 그 값으로 새로 그려요.
			key={`${parseMyCoffeeChatTab(tab)}-${parseDirectionFilter(direction)}`}
			initialTab={parseMyCoffeeChatTab(tab)}
			initialDirection={parseDirectionFilter(direction)}
		/>
	);
}
