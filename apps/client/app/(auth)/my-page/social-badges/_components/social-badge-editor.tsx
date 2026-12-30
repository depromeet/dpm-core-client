'use client';

import { Suspense, useState } from 'react';
import { ErrorBoundary, type ErrorBoundaryFallbackProps } from '@suspensive/react';
import {
	QueryErrorResetBoundary,
	useMutation,
	useQueryClient,
	useSuspenseQuery,
} from '@tanstack/react-query';
import {
	Button,
	ChevronLeft,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	Plus,
	toast,
	XIcon,
} from '@dpm-core/shared';

import { AppHeader } from '@/components/app-header';
import { SafeAreaAppLayout } from '@/components/app-layout';
import { ErrorBox } from '@/components/error-box';
import { LoadingBox } from '@/components/loading-box';
import { replaceMySocialBadgesMutationOptions } from '@/remotes/mutations/member';
import { getMySocialBadgesQuery } from '@/remotes/queries/member';

import { SocialBadgeLogo } from '../../_components/social-badge-logo';
import { SOCIAL_BADGE_MAX_COUNT, type SocialLink, toSocialLinks } from '../../_lib/social-badge';
import { AddLinkSheet } from './add-link-sheet';
import { useLeaveGuard } from './use-leave-guard';

/** 소셜 배지 편집 화면. 추가하거나 지운 내용은 저장해야 반영돼요. */
export const SocialBadgeEditor = () => (
	<SafeAreaAppLayout className="h-dvh bg-background-normal">
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary
					onReset={reset}
					fallback={({ reset: retry }: ErrorBoundaryFallbackProps) => (
						<>
							<AppHeader title="소셜 배지" backHref="/my-page" className="mb-0" />
							<ErrorBox onReset={retry} />
						</>
					)}
				>
					<Suspense
						fallback={
							<>
								<AppHeader title="소셜 배지" backHref="/my-page" className="mb-0" />
								<LoadingBox />
							</>
						}
					>
						<SocialBadgeEditorContent />
					</Suspense>
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	</SafeAreaAppLayout>
);

const SocialBadgeEditorContent = () => {
	const queryClient = useQueryClient();
	const { data } = useSuspenseQuery(getMySocialBadgesQuery);
	const [savedLinks] = useState(() => toSocialLinks(data.data.badges));
	const [links, setLinks] = useState(savedLinks);
	const [isSheetOpen, setIsSheetOpen] = useState(false);

	const isDirty =
		links.length !== savedLinks.length ||
		links.some(({ url }, index) => url !== savedLinks[index]?.url);
	const { isConfirmOpen, setIsConfirmOpen, leave, requestLeave } = useLeaveGuard(isDirty);

	const {
		mutate: save,
		isPending,
		isSuccess,
	} = useMutation(
		replaceMySocialBadgesMutationOptions({
			onSuccess: (response) => {
				queryClient.setQueryData(getMySocialBadgesQuery.queryKey, response);
				toast.success('소셜 배지를 저장했어요');
				leave();
			},
			onError: () => toast.error('저장하지 못했어요. 다시 시도해 주세요.'),
		}),
	);
	const isSaving = isPending || isSuccess;

	return (
		<>
			<AppHeader
				title="소셜 배지"
				className="mb-0 shrink-0"
				leftIcon={
					<button
						type="button"
						aria-label="뒤로 가기"
						disabled={isSaving}
						onClick={requestLeave}
						className="absolute left-4 cursor-pointer"
					>
						<ChevronLeft />
					</button>
				}
			/>
			<div className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pt-2 pb-5">
				<div className="flex flex-col gap-1 pb-2">
					<h1 className="text-title1 font-bold text-label-normal">
						나를 보여 줄 링크를
						<br />
						추가해 주세요
					</h1>
					<p className="text-body2 font-medium text-label-tertiary">
						최대 {SOCIAL_BADGE_MAX_COUNT}개까지 넣을 수 있어요
					</p>
				</div>
				{links.length > 0 ? (
					<ul aria-label="추가한 링크" className="flex flex-col gap-2">
						{links.map((link) => (
							<SocialLinkItem
								key={link.url}
								link={link}
								disabled={isSaving}
								onDelete={() => setLinks(links.filter(({ url }) => url !== link.url))}
							/>
						))}
					</ul>
				) : null}
				{links.length < SOCIAL_BADGE_MAX_COUNT ? (
					<button
						type="button"
						disabled={isSaving}
						onClick={() => setIsSheetOpen(true)}
						className="flex h-13 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-dashed border-gray-300 text-body2 font-semibold text-primary-normal"
					>
						<Plus className="size-4" aria-hidden="true" />
						링크 추가
						<span className="font-medium">
							{links.length}/{SOCIAL_BADGE_MAX_COUNT}
						</span>
					</button>
				) : null}
				{links.length === 0 ? (
					<p className="text-center text-body2 font-medium text-label-assistive">
						GitHub · LinkedIn · Behance · 블로그 등
						<br />
						나를 표현하는 어떤 링크든 넣을 수 있어요
					</p>
				) : null}
			</div>
			<div className="shrink-0 p-4">
				<Button
					variant="secondary"
					size="lg"
					className="w-full"
					disabled={!isDirty}
					loading={isSaving}
					onClick={() => save(links.map(({ type, url }) => ({ type, url })))}
				>
					저장
				</Button>
			</div>

			<AddLinkSheet
				open={isSheetOpen}
				onOpenChange={setIsSheetOpen}
				addedLinks={links}
				onAdd={(link) => setLinks([...links, link])}
			/>

			<Dialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
				<DialogContent showCloseButton={false} className="p-5">
					<DialogHeader className="text-left">
						<DialogTitle className="text-headline2 font-bold text-label-normal">
							저장하지 않고 나갈까요?
						</DialogTitle>
						<DialogDescription className="text-body2 font-medium text-label-tertiary">
							바뀐 내용은 저장되지 않아요.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<Button
							variant="assistive"
							size="lg"
							className="flex-1"
							onClick={() => setIsConfirmOpen(false)}
						>
							계속 편집
						</Button>
						<Button variant="secondary" size="lg" className="flex-1" onClick={leave}>
							나가기
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	);
};

interface SocialLinkItemProps {
	link: SocialLink;
	disabled: boolean;
	onDelete: () => void;
}

const SocialLinkItem = ({ link, disabled, onDelete }: SocialLinkItemProps) => (
	<li className="flex items-center gap-2 rounded-xl bg-background-subtle p-3">
		<div className="flex min-w-0 flex-1 items-center gap-3">
			<SocialBadgeLogo link={link} />
			<div className="min-w-0 flex-1">
				<p className="truncate text-body2 font-semibold text-label-normal">{link.title}</p>
				<p className="truncate text-caption1 text-label-tertiary">{link.address}</p>
			</div>
		</div>
		<button
			type="button"
			aria-label={`${link.title} 삭제`}
			disabled={disabled}
			onClick={onDelete}
			className="-m-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center text-label-assistive"
		>
			<XIcon aria-hidden="true" />
		</button>
	</li>
);
