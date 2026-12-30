import type { Metadata } from 'next';

import { SocialBadgeEditor } from './_components/social-badge-editor';

export const metadata: Metadata = {
	title: '소셜 배지 - Depromeet',
};

export default function SocialBadgesPage() {
	return <SocialBadgeEditor />;
}
