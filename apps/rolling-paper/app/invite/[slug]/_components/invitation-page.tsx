'use client';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Txt } from '@depromeet/dpm-system';
import { useQuery } from '@tanstack/react-query';

import { getApiErrorStatus } from '@/shared/api';
import { type InvitationPreviewResponse, rollingPaperQueries } from '@/shared/api/rolling-paper';
import { Button } from '@/shared/components/ui';
import { useMyInfo } from '@/shared/hooks';
import {
	getInvitationPath,
	getInvitationRollingPapersPath,
	InvitationLayout,
} from '@/shared/invitation';
import { KakaoStartButton } from '@/shared/kakao';
import { useAppSessionReady } from '@/shared/webview';

import { SelfInvitationRedirect } from './self-invitation-redirect';

const invitationButtonClassName = 'min-h-12 px-3 text-center wrap-break-word whitespace-normal';

interface InvitationPageProps {
	slug: string;
	invitation: InvitationPreviewResponse;
	initialGuest: boolean;
}

export function InvitationPage({ slug, invitation, initialGuest }: InvitationPageProps) {
	const isAppSessionReady = useAppSessionReady();
	const member = useMyInfo({
		enabled: isAppSessionReady,
		initialData: initialGuest ? null : undefined,
	});
	const canCheckInvitation = isAppSessionReady && member.isSuccess && Boolean(member.data);
	const preview = useQuery({
		...rollingPaperQueries.invitationPreview(slug),
		initialData: invitation,
		enabled: canCheckInvitation,
		throwOnError: false,
	});
	const { ownerName: name, receivedCount, isMine } = preview.data;

	const previewStatus = canCheckInvitation ? getApiErrorStatus(preview.error) : null;
	const isInvalidInvitation = previewStatus === 400 || previewStatus === 404;
	const hasMemberError = member.isError && !member.isGuest;
	const hasPreviewError = canCheckInvitation && preview.isError && previewStatus !== 401;
	const isCheckingMember = !isAppSessionReady || member.isPending || member.isFetching;
	const isChecking = isCheckingMember || preview.isFetching;
	const shouldShowRetry = !isChecking && (hasMemberError || hasPreviewError);
	const shouldShowLogin = !isChecking && (member.isGuest || previewStatus === 401);
	const canOpenRollingPaper = !isChecking && canCheckInvitation && preview.isSuccess;

	if (isInvalidInvitation) {
		notFound();
	}

	if (canOpenRollingPaper && isMine) {
		return <SelfInvitationRedirect />;
	}

	return (
		<InvitationLayout
			title={
				<>
					{name}님이
					<br />
					롤링페이퍼를 기다려요
				</>
			}
			description={
				<>
					크리스마스를 기념해 {name}님에게
					<br />
					따뜻한 한마디를 남겨주세요
				</>
			}
			caption={
				<span>
					지금까지 <span className="font-semibold">{receivedCount}</span>개의 롤링페이퍼를 받았어요
				</span>
			}
		>
			{isChecking ? (
				<Button type="button" variant="navy" disabled>
					{isCheckingMember ? '로그인을 확인하고 있어요' : '초대장을 확인하고 있어요'}
				</Button>
			) : null}
			{shouldShowRetry ? (
				<>
					<Txt as="p" variant="body2" className="text-rp-navy mb-2 text-center">
						초대장을 확인하지 못했어요
					</Txt>
					<Button
						type="button"
						variant="navy"
						onClick={() => (hasMemberError ? member.refetch() : preview.refetch())}
					>
						다시 시도
					</Button>
				</>
			) : null}
			{shouldShowLogin ? <KakaoStartButton invitationPath={getInvitationPath(slug)} /> : null}
			{canOpenRollingPaper ? (
				<Button asChild variant="navy" className={invitationButtonClassName}>
					<Link href={getInvitationRollingPapersPath(slug)}>{name}님 롤링페이퍼 보러가기</Link>
				</Button>
			) : null}
		</InvitationLayout>
	);
}
