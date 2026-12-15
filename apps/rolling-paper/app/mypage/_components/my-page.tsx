'use client';

import Image from 'next/image';
import Link from 'next/link';
import { redirect, RedirectType } from 'next/navigation';
import { toast, Txt } from '@depromeet/dpm-system';
import { useMutation } from '@tanstack/react-query';

import { toApiError } from '@/shared/api';
import { rollingPaperMutations } from '@/shared/api/rolling-paper';
import { ChevronRight } from '@/shared/components/icons';
import { QueryRetry } from '@/shared/components/query-retry';
import { FEEDBACK_URL } from '@/shared/constants';
import { useMyInfo } from '@/shared/hooks';
import { AppLayoutContent } from '@/shared/layout';
import { getProfileImage } from '@/shared/rolling-paper';
import { useAppSessionReady } from '@/shared/webview';

import { ExternalLink } from './external-link';
import { MyPageFooter } from './my-page-footer';
import { MyPageHeader } from './my-page-header';
import { WithdrawDialog } from './withdraw-dialog';

const menuItemClassName =
	'text-label-subtle flex min-h-12 w-full items-center justify-between gap-2';

export function MyPage() {
	const isAppSessionReady = useAppSessionReady();
	const {
		data: member,
		isGuest,
		isPending,
		isMemberError,
		isFetching,
		refetch,
	} = useMyInfo(isAppSessionReady, { throwOnError: false });

	const {
		mutate: logout,
		isPending: isLoggingOut,
		isSuccess: hasLoggedOut,
	} = useMutation({
		...rollingPaperMutations.logout,
		onSuccess: () => {
			window.location.replace('/');
		},
		onError: async (error) => {
			const { message } = await toApiError(error);
			toast.error(message);
		},
	});

	if (!isAppSessionReady || isPending) {
		return <MyPageHeader />;
	}

	if (isMemberError) {
		return (
			<>
				<MyPageHeader />
				<QueryRetry
					message="내 정보를 불러오지 못했어요"
					isFetching={isFetching}
					onRetry={() => refetch()}
				/>
			</>
		);
	}

	if (isGuest || member?.isDeeper !== false) {
		redirect('/', RedirectType.replace);
	}

	return (
		<>
			<MyPageHeader />
			<AppLayoutContent className="flex-none">
				<div className="flex flex-col gap-4 px-5 pt-5">
					<div className="flex items-center gap-3 rounded-lg bg-background-normal p-4">
						<Image
							src={getProfileImage(member.name, 'light')}
							width={60}
							height={60}
							alt=""
							priority
							className="size-15 shrink-0"
						/>
						<Txt
							as="p"
							variant="body1"
							weight="semibold"
							className="wrap-anywhere text-label-normal"
						>
							{member.name}
						</Txt>
					</div>
					<section className="flex flex-col gap-2 rounded-lg bg-background-normal p-4">
						<Txt as="h2" variant="body2" weight="semibold" className="text-label-assistive">
							일반
						</Txt>
						<ul>
							<li>
								<Link href="/me" className={menuItemClassName}>
									<MenuLabel>내 롤링페이퍼</MenuLabel>
								</Link>
							</li>
							<li>
								<ExternalLink href={FEEDBACK_URL} className={menuItemClassName}>
									<MenuLabel>의견 남기기</MenuLabel>
								</ExternalLink>
							</li>
							<li>
								<button
									type="button"
									className={menuItemClassName}
									disabled={isLoggingOut || hasLoggedOut}
									onClick={() => logout()}
								>
									<MenuLabel>로그아웃</MenuLabel>
								</button>
							</li>
							<li>
								<WithdrawDialog>
									<button type="button" className={menuItemClassName}>
										<MenuLabel>탈퇴</MenuLabel>
									</button>
								</WithdrawDialog>
							</li>
						</ul>
					</section>
				</div>
			</AppLayoutContent>
			<MyPageFooter />
		</>
	);
}

interface MenuLabelProps {
	children: string;
}

function MenuLabel({ children }: MenuLabelProps) {
	return (
		<>
			<Txt as="span" variant="body2" weight="medium">
				{children}
			</Txt>
			<ChevronRight className="shrink-0 text-icon-noraml" />
		</>
	);
}
