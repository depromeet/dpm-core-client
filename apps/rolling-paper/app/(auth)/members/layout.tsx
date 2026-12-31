import type { ReactNode } from 'react';

import { MemberSearchProvider } from './_providers/member-search';

interface MembersLayoutProps {
	children: ReactNode;
}

export default function MembersLayout({ children }: MembersLayoutProps) {
	return <MemberSearchProvider>{children}</MemberSearchProvider>;
}
