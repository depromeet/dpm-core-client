import { AppLayout } from '@/shared/layout';

import { HomePage } from './_components';
import { getMailBoxFormat } from './_utils/get-mailbox-format';

interface HomeProps {
	searchParams: Promise<{ mailbox?: string | string[] }>;
}

/**
 * TODO
 * 앱 -> 웹으로 첫 진입 시 postMessage로 넘어오는 토큰 설정하는 로직 추가하기
 */
export default async function Home({ searchParams }: HomeProps) {
	const mailboxFormat = await getMailBoxFormat();

	return (
		<AppLayout safeAreaEdges={['left', 'right']}>
			<HomePage mailboxFormat={mailboxFormat} />
		</AppLayout>
	);
}
