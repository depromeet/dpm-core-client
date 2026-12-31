'use client';

import { Suspense, use, useState } from 'react';
import { ErrorBoundary } from '@suspensive/react';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { type AnnouncementDetail, announcement } from '@dpm-core/api';

import { AppHeader } from '@/components/app-header';
import { SafeAreaAppLayout } from '@/components/app-layout';
import { ErrorBox, ErrorBoxFallback } from '@/components/error-box';
import { LoadingBox } from '@/components/loading-box';
import { NoticeInfo } from '@/components/notice';
import { useExternalLinkClick } from '@/hooks/use-external-link-click';
import { formatISOStringToDotDate, formatISOStringToKoreanDate } from '@/lib/date';
import { getAnnouncementDetailQuery } from '@/remotes/queries/announcement';

import { AnnouncementDetailBackButton } from './components/announcement-detail-back-button';
import { AssignmentInfoCard } from './components/assignment-info-card';
import { ReadButton } from './components/read-button';

type NoticeTagType = 'default' | 'assignment' | 'individual' | 'team' | 'etc';

function getTagsFromAnnouncement(detail: AnnouncementDetail): NoticeTagType[] {
	if (detail.announcementType === 'ASSIGNMENT') {
		const tags: NoticeTagType[] = ['assignment'];
		if (detail.assignment?.submitType === 'INDIVIDUAL') tags.push('individual');
		if (detail.assignment?.submitType === 'TEAM') tags.push('team');
		return tags;
	}
	if (detail.announcementType === 'NOTICE') return ['default'];
	return ['etc'];
}

interface NoticeDetailContentProps {
	announcementId: number;
}

const NoticeDetailContent = ({ announcementId }: NoticeDetailContentProps) => {
	const queryClient = useQueryClient();
	const handleExternalLinkClick = useExternalLinkClick();

	const {
		data: { data: detail },
	} = useSuspenseQuery(getAnnouncementDetailQuery(announcementId));

	const [isRead, setIsRead] = useState(detail.isRead);
	const [showTooltip, setShowTooltip] = useState(!detail.isRead);

	const { mutate: markAsRead } = useMutation({
		mutationFn: () => announcement.markAsRead(announcementId),
		onMutate: () => {
			const previousIsRead = isRead;
			const previousShowTooltip = showTooltip;

			setIsRead(true);
			setShowTooltip(false);

			return { previousIsRead, previousShowTooltip };
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['announcement-detail', announcementId] });
		},
		onError: (_error, _variables, context) => {
			if (context) {
				setIsRead(context.previousIsRead);
				setShowTooltip(context.previousShowTooltip);
			}
		},
	});

	const handleReadClick = () => {
		if (isRead) return;
		markAsRead();
	};

	const isAssignment = detail.announcementType === 'ASSIGNMENT';
	const tags = getTagsFromAnnouncement(detail);
	const formattedDate = formatISOStringToDotDate(detail.createdAt);
	const formattedDueAt = detail.assignment?.dueAt
		? formatISOStringToKoreanDate(detail.assignment.dueAt)
		: undefined;

	return (
		<div className="flex min-w-0 flex-1 flex-col gap-5 p-4">
			<NoticeInfo
				title={detail.title}
				date={formattedDate}
				readCount={detail.markAsReadCount}
				tags={tags}
			/>

			<div className="h-px w-full bg-line-normal" />

			{isAssignment && (
				<AssignmentInfoCard
					dueAt={formattedDueAt}
					assignmentType={detail.assignment?.submitType ?? null}
					submitLink={detail.assignment?.submitLink}
				/>
			)}

			<div
				className="ProseMirror text-body2 font-medium wrap-break-word text-label-normal"
				onClick={handleExternalLinkClick}
				dangerouslySetInnerHTML={{ __html: detail.content }}
			/>

			<ReadButton
				readCount={detail.markAsReadCount}
				isRead={isRead}
				showTooltip={showTooltip}
				onClick={handleReadClick}
			/>
		</div>
	);
};

interface NoticeDetailPageProps {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ returnTo?: string | string[] }>;
}

const NoticeDetailPage = ({ params: paramsPromise, searchParams }: NoticeDetailPageProps) => {
	const params = use(paramsPromise);
	const { returnTo } = use(searchParams);
	const safeReturnTo = returnTo === '/' ? '/' : '/announcement';
	const announcementId = Number(params.id);

	if (Number.isNaN(announcementId)) {
		return (
			<SafeAreaAppLayout className="bg-background-normal">
				<AppHeader
					title="공지 상세"
					className="mb-0"
					leftIcon={<AnnouncementDetailBackButton returnTo={safeReturnTo} />}
				/>
				<ErrorBox onReset={() => {}} />
			</SafeAreaAppLayout>
		);
	}

	return (
		<SafeAreaAppLayout className="bg-background-normal">
			<AppHeader
				title="공지 상세"
				className="mb-0"
				leftIcon={<AnnouncementDetailBackButton returnTo={safeReturnTo} />}
			/>
			<ErrorBoundary fallback={ErrorBoxFallback}>
				<Suspense
					fallback={
						<div className="flex flex-1 items-center justify-center">
							<LoadingBox />
						</div>
					}
				>
					<div className="flex min-w-0 flex-1 overflow-y-auto">
						<NoticeDetailContent announcementId={announcementId} />
					</div>
				</Suspense>
			</ErrorBoundary>
		</SafeAreaAppLayout>
	);
};

export default NoticeDetailPage;
