'use client';

import Image from 'next/image';
import Script from 'next/script';
import type { ReactElement } from 'react';
import { toast } from '@depromeet/dpm-system';
import { useMutation } from '@tanstack/react-query';

import kakaoShare from '@/public/kakao/kakao-share.png';
import { rollingPaperMutations } from '@/shared/api/rolling-paper';
import {
	DrawerContent,
	Drawer,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from '@/shared/components/ui';
import { env } from '@/shared/config';

import { LinkIcon } from '../components/icons';
import {
	getInvitationImagePath,
	getInvitationPath,
	getInvitationTitle,
	invitationImageSize,
} from './invitation';

const mockInvitationName = '홍길동';
const kakaoJavaScriptKey = env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY;

interface InvitationShareBottomSheetProps {
	children: ReactElement;
	// 다른 화면들에서 타입 에러가 나기 때문에 임시로 optional 선언
	memberName?: string;
}

export function InvitationShareBottomSheet({
	children,
	memberName,
}: InvitationShareBottomSheetProps) {
	const { data, isError, isPending, mutate } = useMutation(rollingPaperMutations.createInvite);
	const isLiveInvite = memberName !== undefined;
	const invitationName = memberName ?? mockInvitationName;
	const isInviteReady = !isLiveInvite || !!data;

	const invitationId = data?.inviteSlug;

	const handleOpenChange = (open: boolean) => {
		if (open && isLiveInvite && !data && !isPending) {
			mutate();
		}
	};

	const handleShareOnKakaoTalk = async () => {
		if (!invitationId) {
			return;
		}

		try {
			const kakao = window.Kakao;

			if (!kakao) {
				throw new Error('Kakao SDK unavailable');
			}

			if (!kakao.isInitialized()) {
				if (!kakaoJavaScriptKey) {
					throw new Error('Kakao JavaScript key unavailable');
				}

				kakao.init(kakaoJavaScriptKey);
			}

			const url = new URL(getInvitationPath(invitationId), window.location.origin).href;
			const link = { mobileWebUrl: url, webUrl: url };

			const imageUrl = new URL(getInvitationImagePath(invitationId), window.location.origin);

			await kakao.Share.sendDefault({
				objectType: 'feed',
				content: {
					title: getInvitationTitle(invitationName),
					description:
						'내 롤링페이퍼에 너의 흔적을 남겨줘! 너도 만들면 나도 한 줄 남기러 갈게 ㅎㅎ',
					imageUrl: imageUrl.href,
					imageWidth: invitationImageSize.width,
					imageHeight: invitationImageSize.height,
					link,
				},
				buttons: [{ title: '초대장 열기', link }],
			});
		} catch {
			toast.error('카카오톡 공유를 열 수 없어요');
		}
	};

	const handleCopyLink = async () => {
		if (!invitationId) {
			return;
		}

		try {
			const url = new URL(getInvitationPath(invitationId), window.location.origin).href;

			await navigator.clipboard.writeText(url);
			toast.success('링크를 복사했어요');
		} catch {
			toast.error('링크를 복사할 수 없어요');
		}
	};

	return (
		<Drawer noBodyStyles repositionInputs={false} onOpenChange={handleOpenChange}>
			{kakaoJavaScriptKey ? (
				<Script
					src="https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js"
					integrity="sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj"
					crossOrigin="anonymous"
				/>
			) : null}
			<DrawerTrigger asChild>{children}</DrawerTrigger>
			<DrawerContent
				edgeColors={{ bottom: 'var(--color-background-normal)' }}
				className="mx-auto max-w-lg rounded-t-[1.25rem] pb-[max(1.875rem,var(--spacing-safe-area-bottom))] data-[vaul-drawer-direction=bottom]:right-(--removed-body-scroll-bar-size,0px)"
			>
				<div
					aria-hidden="true"
					className="mx-auto mt-5 h-1 w-12 shrink-0 rounded-full bg-background-heavy"
				/>
				<DrawerHeader
					showCloseButton={false}
					className="items-start gap-2 px-4 pt-5 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left"
				>
					<DrawerTitle className="text-xl font-bold">초대장 보내기</DrawerTitle>
					<DrawerDescription>
						친구가 링크로 들어와 내게 롤링페이퍼를 써줄 수 있어요
					</DrawerDescription>
				</DrawerHeader>
				<div className="flex justify-center gap-6 px-4 pt-5" aria-busy={isPending}>
					<button
						type="button"
						disabled={!isInviteReady}
						onClick={handleShareOnKakaoTalk}
						className="flex flex-col items-center gap-2 text-sm text-label-tertiary disabled:opacity-40"
					>
						<span className="bg-kakao grid size-14 place-items-center rounded-full pt-0.75">
							<Image src={kakaoShare} alt="" width={31} height={31} />
						</span>
						카카오톡
					</button>
					<button
						type="button"
						disabled={!isInviteReady}
						onClick={handleCopyLink}
						className="flex flex-col items-center gap-2 text-sm text-label-tertiary disabled:opacity-40"
					>
						<span className="text-rp-night-900 grid size-14 place-items-center rounded-full border border-line-normal bg-background-normal">
							<LinkIcon className="size-5" />
						</span>
						링크 복사
					</button>
				</div>
				{isError ? (
					<div className="mt-4 px-4 text-center text-sm">
						<output className="block">초대장 링크를 만들지 못했어요.</output>
						<button type="button" className="mt-2 underline" onClick={() => mutate()}>
							다시 시도
						</button>
					</div>
				) : null}
			</DrawerContent>
		</Drawer>
	);
}
