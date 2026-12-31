import type { Metadata } from 'next';

import { ApplyCompleteScreen } from '../../../../_components/apply-complete-screen';

export const metadata: Metadata = {
	title: '커피챗 신청 - Depromeet',
};

export default function CoffeeChatApplyCompletePage() {
	return <ApplyCompleteScreen />;
}
