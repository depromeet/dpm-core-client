import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { DipperCardContainer } from '../../_components/dipper-card-container';
import { parseDipperCardSource } from '../../_lib/dipper-card';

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

	return <DipperCardContainer memberId={parsedMemberId} source={parseDipperCardSource(source)} />;
}
