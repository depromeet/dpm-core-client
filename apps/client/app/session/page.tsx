import { GAPageTracker } from '@dpm-core/analytics';

import { AppHeader } from '@/components/app-header';
import { SafeAreaAppLayout } from '@/components/app-layout';
import { BottomTabBar } from '@/components/bottom-tab-bar';

import { SessionList } from './_components/session-list';
import { SessionPageTracker } from './_components/session-page-tracker';

export default function SessionPage() {
	return (
		<SafeAreaAppLayout hasBottomTabBar className="h-dvh bg-background-normal">
			<GAPageTracker type="session" />
			<SessionPageTracker />
			<AppHeader hideBackButton title="세션" className="mb-1.5" />
			<SessionList />
			<BottomTabBar />
		</SafeAreaAppLayout>
	);
}
