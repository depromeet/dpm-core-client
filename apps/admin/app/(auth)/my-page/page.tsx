import { AppHeader } from '@/components/app-header';
import { AppLayout } from '@/components/app-layout';
import { Footer } from '@/components/footer';

import { MyPageAvatarInfo } from './_components/my-page-avatar-info';
import { MyPageDetailInfo } from './_components/my-page-detail-info';
import { MyPageTracker } from './_components/my-page-tracker';

const MyPage = () => {
	return (
		<AppLayout>
			<MyPageTracker />
			<AppHeader title="마이페이지" backHref="/" />

			<MyPageAvatarInfo />

			<MyPageDetailInfo />

			<Footer />
		</AppLayout>
	);
};

export default MyPage;
