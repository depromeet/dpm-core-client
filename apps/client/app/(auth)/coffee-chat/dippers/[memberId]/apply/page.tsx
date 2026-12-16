import type { Metadata } from 'next';

import { ApplyStoryScreen } from '../../../_components/apply-story-screen';

export const metadata: Metadata = {
	title: '커피챗 신청 - Depromeet',
};

export default function CoffeeChatApplyStoryPage() {
	return <ApplyStoryScreen />;
}
