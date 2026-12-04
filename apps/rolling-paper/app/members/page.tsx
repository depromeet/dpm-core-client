import { AppLayout } from '@/shared/layout';

import { MemberSearchPage } from './_components';

export default function MembersPage() {
	return (
		<AppLayout className="bg-background-normal" safeAreaEdges={['right', 'bottom', 'left']}>
			<MemberSearchPage />
		</AppLayout>
	);
}
