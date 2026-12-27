import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CoffeeChatHome } from './_components/coffee-chat-home';

export const metadata: Metadata = {
	title: '커피챗 - Depromeet',
};

export default function CoffeeChatPage() {
	return (
		<Suspense>
			<CoffeeChatHome />
		</Suspense>
	);
}
