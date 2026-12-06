import { AppLayout } from '@/shared/layout';

import { HomePage } from './_components';
import { getMailBoxFormat } from './_utils/get-mailbox-format';

export default async function Page() {
	const mailboxFormat = await getMailBoxFormat();

	return (
		<AppLayout>
			<HomePage mailboxFormat={mailboxFormat} />
		</AppLayout>
	);
}
