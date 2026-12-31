import type { Metadata } from 'next';

import { ApplyScheduleScreen } from '../../../../_components/apply-schedule-screen';

export const metadata: Metadata = {
	title: '커피챗 신청 - Depromeet',
};

export default function CoffeeChatApplySchedulePage() {
	return <ApplyScheduleScreen />;
}
