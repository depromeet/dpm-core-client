import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { DipperCardScreen } from '../../_components/dipper-card-screen';
import { parseDipperCardSource } from '../../_lib/dipper-card';
import { getMockDipperCard } from '../../_lib/mock-dipper-card';

export const metadata: Metadata = {
	title: '디퍼 명함 - Depromeet',
};

export default async function DipperCardPage({
	params,
	searchParams,
}: {
	params: Promise<{ memberId: string }>;
	searchParams: Promise<{ source?: string | string[] }>;
}) {
	const { memberId } = await params;
	const { source } = await searchParams;
	const parsedMemberId = Number(memberId);
	if (!Number.isInteger(parsedMemberId) || parsedMemberId <= 0) notFound();

	// 서버 API가 나오기 전까지 목 데이터로 그려요.
	return (
		<DipperCardScreen
			card={getMockDipperCard(parsedMemberId)}
			source={parseDipperCardSource(source)}
		/>
	);
}
