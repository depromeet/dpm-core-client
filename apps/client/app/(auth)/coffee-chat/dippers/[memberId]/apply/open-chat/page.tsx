import type { Metadata } from 'next';

import { ApplyOpenChatScreen } from '../../../../_components/apply-open-chat-screen';

export const metadata: Metadata = {
	title: '커피챗 신청 - Depromeet',
};

export default function CoffeeChatApplyOpenChatPage() {
	return <ApplyOpenChatScreen />;
}
